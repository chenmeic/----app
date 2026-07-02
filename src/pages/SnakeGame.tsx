/**
 * SnakeGame - 贪吃蛇小游戏
 *
 * 经典贪吃蛇游戏，使用 Canvas 渲染，支持方向键和 WASD 控制。
 * 吃到食物加分并加速，撞墙或撞到自己游戏结束。
 * 最高分记录保存在 localStorage 中。
 */

import { useEffect, useRef, useState, useCallback } from 'react'

// ===== 游戏常量 =====
const GRID_SIZE = 20 // 20x20 网格
const CELL_SIZE = 20 // 每格像素
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE // 400px
const INITIAL_SPEED = 150 // 初始速度（毫秒/帧）
const SPEED_INCREMENT = 3 // 每吃一个食物加速（毫秒）
const MIN_ALPHA = 0.1 // 蛇身最小透明度，防止尾部完全消失

// 方向向量
const DIRECTION = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
} as const

type Point = { x: number; y: number }
type Direction = (typeof DIRECTION)[keyof typeof DIRECTION]

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(() => {
    try {
      const saved = localStorage.getItem('snake-best-score')
      if (saved) {
        const parsed = parseInt(saved, 10)
        return isNaN(parsed) ? 0 : parsed
      }
      return 0
    } catch {
      // 隐私浏览模式下 localStorage 可能不可用
      return 0
    }
  })
  const [gameOver, setGameOver] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const isPlayingRef = useRef(false) // 供 rAF 回调读取，避免闭包陈旧

  // 游戏状态用 ref，避免每次渲染重建
  const snakeRef = useRef<Point[]>([])
  const foodRef = useRef<Point>({ x: 0, y: 0 })
  const directionRef = useRef<Direction>(DIRECTION.RIGHT)
  // 方向输入队列：替代单槽缓冲，防止同帧内连续按键丢失方向
  const directionQueueRef = useRef<Direction[]>([])
  const speedRef = useRef(INITIAL_SPEED)
  const gameLoopRef = useRef<number | null>(null)
  const drawLoopRef = useRef<number | null>(null)
  const lastMoveRef = useRef(0)

  // 保存最高分（带错误处理）
  const saveBestScore = useCallback((s: number) => {
    try {
      localStorage.setItem('snake-best-score', s.toString())
    } catch {
      // 隐私浏览模式下 localStorage 可能不可用，静默失败
    }
  }, [])

  // 生成随机食物位置（避开蛇身），如果随机失败则扫描网格
  const spawnFood = useCallback((): Point => {
    const snake = snakeRef.current
    // 先尝试随机生成
    let pos: Point
    let attempts = 0
    do {
      pos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      }
      attempts++
    } while (
      snake.some((segment) => segment.x === pos.x && segment.y === pos.y) &&
      attempts < 1000
    )
    // 如果随机尝试全部失败（网格几乎满），扫描所有空格
    if (attempts >= 1000) {
      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          if (!snake.some((seg) => seg.x === x && seg.y === y)) {
            return { x, y }
          }
        }
      }
      // 网格完全被蛇占据（游戏胜利状态），返回蛇头位置作为兜底
      return { x: snake[0].x, y: snake[0].y }
    }
    return pos
  }, [])

  // 初始化游戏
  const initGame = useCallback(() => {
    const centerX = Math.floor(GRID_SIZE / 2)
    const centerY = Math.floor(GRID_SIZE / 2)
    // 蛇初始：头朝右，共3节
    snakeRef.current = [
      { x: centerX, y: centerY },
      { x: centerX - 1, y: centerY },
      { x: centerX - 2, y: centerY },
    ]
    directionRef.current = DIRECTION.RIGHT
    directionQueueRef.current = []
    speedRef.current = INITIAL_SPEED
    foodRef.current = spawnFood()
    setScore(0)
    setGameOver(false)
    setIsPlaying(true)
    isPlayingRef.current = true
    lastMoveRef.current = 0
  }, [spawnFood])

  // 游戏结束
  const endGame = useCallback(() => {
    setIsPlaying(false)
    isPlayingRef.current = false
    setGameOver(true)
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current)
      gameLoopRef.current = null
    }
    // 更新最高分
    setScore((currentScore) => {
      setBestScore((prevBest) => {
        if (currentScore > prevBest) {
          saveBestScore(currentScore)
          return currentScore
        }
        return prevBest
      })
      return currentScore
    })
  }, [saveBestScore])

  // 游戏主循环
  const gameLoop = useCallback(
    (timestamp: number) => {
      if (!isPlayingRef.current) return

      if (timestamp - lastMoveRef.current >= speedRef.current) {
        lastMoveRef.current = timestamp

        // 从方向队列中取出最新的有效方向
        while (directionQueueRef.current.length > 0) {
          const nextDir = directionQueueRef.current.shift()!
          const currentDir = directionRef.current
          const isOpposite =
            currentDir.x + nextDir.x === 0 && currentDir.y + nextDir.y === 0
          if (!isOpposite) {
            directionRef.current = nextDir
          }
        }

        const dir = directionRef.current
        const head = snakeRef.current[0]
        const newHead: Point = {
          x: head.x + dir.x,
          y: head.y + dir.y,
        }

        // 检测撞墙
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          endGame()
          return
        }

        // 检测撞自己
        const willEat =
          newHead.x === foodRef.current.x && newHead.y === foodRef.current.y
        const bodyToCheck = willEat
          ? snakeRef.current
          : snakeRef.current.slice(0, -1)
        if (bodyToCheck.some((seg) => seg.x === newHead.x && seg.y === newHead.y)) {
          endGame()
          return
        }

        // 移动蛇
        const newSnake = [newHead, ...snakeRef.current]
        if (willEat) {
          // 吃到食物：不删尾巴，加速
          setScore((prev) => prev + 10)
          speedRef.current = Math.max(50, speedRef.current - SPEED_INCREMENT)
          foodRef.current = spawnFood()
        } else {
          // 正常移动：删尾巴
          newSnake.pop()
        }
        snakeRef.current = newSnake
      }

      gameLoopRef.current = requestAnimationFrame(gameLoop)
    },
    [spawnFood, endGame]
  )

  // 绘制
  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 清空画布
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

    // 画网格线
    ctx.strokeStyle = '#334155'
    ctx.lineWidth = 0.5
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath()
      ctx.moveTo(i * CELL_SIZE, 0)
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * CELL_SIZE)
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE)
      ctx.stroke()
    }

    // 画食物
    const food = foodRef.current
    ctx.fillStyle = '#ef4444'
    ctx.beginPath()
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 1,
      0,
      Math.PI * 2
    )
    ctx.fill()

    // 画蛇
    snakeRef.current.forEach((segment, index) => {
      const x = segment.x * CELL_SIZE
      const y = segment.y * CELL_SIZE
      // 蛇头颜色亮一些，蛇身渐暗（设置最小透明度避免尾部消失）
      if (index === 0) {
        ctx.fillStyle = '#22c55e'
      } else {
        const alpha = Math.max(MIN_ALPHA, 1 - index * 0.03)
        ctx.fillStyle = `rgba(74, 222, 128, ${alpha})`
      }
      ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2)
      // 蛇头画眼睛
      if (index === 0) {
        ctx.fillStyle = '#fff'
        const dir = directionRef.current
        const eyeSize = 4
        const eyeOffset = 5
        if (dir.x === 0) {
          // 上下移动：眼睛左右
          ctx.fillRect(x + eyeOffset, y + eyeOffset, eyeSize, eyeSize)
          ctx.fillRect(x + CELL_SIZE - eyeOffset - eyeSize, y + eyeOffset, eyeSize, eyeSize)
        } else {
          // 左右移动：眼睛上下
          ctx.fillRect(x + eyeOffset, y + eyeOffset, eyeSize, eyeSize)
          ctx.fillRect(x + eyeOffset, y + CELL_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize)
        }
      }
    })
  }, [])

  // 键盘输入 + 窗口失焦暂停
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault()
          directionQueueRef.current.push(DIRECTION.UP)
          break
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault()
          directionQueueRef.current.push(DIRECTION.DOWN)
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault()
          directionQueueRef.current.push(DIRECTION.LEFT)
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault()
          directionQueueRef.current.push(DIRECTION.RIGHT)
          break
      }
    }

    // 窗口失焦时暂停游戏
    const handleBlur = () => {
      if (isPlayingRef.current) {
        endGame()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('blur', handleBlur)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('blur', handleBlur)
    }
  }, [endGame])

  // 渲染循环（仅在游戏进行中绘制以节省资源）
  useEffect(() => {
    if (!isPlaying) {
      if (drawLoopRef.current) {
        cancelAnimationFrame(drawLoopRef.current)
        drawLoopRef.current = null
      }
      return
    }

    const render = () => {
      draw()
      drawLoopRef.current = requestAnimationFrame(render)
    }
    drawLoopRef.current = requestAnimationFrame(render)
    return () => {
      if (drawLoopRef.current) {
        cancelAnimationFrame(drawLoopRef.current)
        drawLoopRef.current = null
      }
    }
  }, [isPlaying, draw])

  // 游戏循环
  useEffect(() => {
    if (isPlaying) {
      lastMoveRef.current = performance.now()
      gameLoopRef.current = requestAnimationFrame(gameLoop)
    }
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current)
        gameLoopRef.current = null
      }
    }
  }, [isPlaying, gameLoop])

  return (
    <div className="max-w-lg mx-auto text-center">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">🐍 贪吃蛇</h2>
      <p className="text-sm text-gray-400 mb-6">方向键 ↑↓←→ 或 WASD 控制移动</p>

      {/* 分数面板 */}
      <div className="flex justify-center gap-8 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-6 py-3">
          <p className="text-xs text-gray-400 mb-1">当前得分</p>
          <p className="text-2xl font-bold text-indigo-600" aria-live="polite">{score}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-6 py-3">
          <p className="text-xs text-gray-400 mb-1">最高记录</p>
          <p className="text-2xl font-bold text-amber-500">{bestScore}</p>
        </div>
      </div>

      {/* 游戏画布 */}
      {isPlaying && (
        <div className="inline-block rounded-xl overflow-hidden shadow-lg border-4 border-gray-700">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="block"
            role="img"
            aria-label="贪吃蛇游戏画布，使用方向键控制蛇的移动"
          />
        </div>
      )}

      {/* 未开始时的占位提示 */}
      {!isPlaying && !gameOver && (
        <div
          className="inline-flex items-center justify-center rounded-xl border-4 border-dashed border-gray-300 bg-gray-100"
          style={{ width: CANVAS_SIZE + 8, height: CANVAS_SIZE + 8 }}
        >
          <p className="text-gray-400 text-sm">点击下方按钮开始游戏</p>
        </div>
      )}

      {/* 游戏结束时的静态画面 */}
      {!isPlaying && gameOver && (
        <div className="inline-block rounded-xl overflow-hidden shadow-lg border-4 border-gray-700 opacity-50">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="block"
            role="img"
            aria-label="贪吃蛇游戏已结束的画面"
          />
        </div>
      )}

      {/* 游戏结束遮罩 / 开始按钮 */}
      {!isPlaying && (
        <div className="mt-6">
          {gameOver && (
            <p className="text-red-500 font-bold text-lg mb-3">
              💀 游戏结束！得分：{score}
            </p>
          )}
          <button
            onClick={initGame}
            className="px-8 py-3 bg-indigo-600 text-white font-medium rounded-lg
                       hover:bg-indigo-700 active:bg-indigo-800 transition-colors cursor-pointer text-lg"
          >
            {gameOver ? '再来一局' : '🎮 开始游戏'}
          </button>
        </div>
      )}

      {/* 操作提示 */}
      {isPlaying && (
        <div className="mt-6 flex justify-center gap-4 text-xs text-gray-400">
          <span>↑↓←→ 方向键</span>
          <span>或</span>
          <span>W A S D</span>
        </div>
      )}
    </div>
  )
}
