import { useState, useMemo } from 'react'
import { getMonthlyOverview, getAvailableYears } from '../data/db'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'

// 饼图颜色
const COLORS = [
  '#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#14b8a6', '#06b6d4',
]

export default function Statistics() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const availableYears = useMemo(() => getAvailableYears(), [])

  // 获取统计数据
  const overview = useMemo(() => getMonthlyOverview(year, month), [year, month])

  // 饼图数据
  const pieData = useMemo(
    () =>
      overview.categoryStats.map((s) => ({
        name: `${s.icon} ${s.categoryName}`,
        value: s.totalAmount,
      })),
    [overview]
  )

  // 柱状图数据
  const barData = useMemo(
    () =>
      overview.dailyStats.map((d) => ({
        date: d.date.split('-')[2] + '日',
        amount: d.totalAmount,
      })),
    [overview]
  )

  // 自定义 Tooltip
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) => {
    if (active && payload && payload.length > 0) {
      return (
        <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-gray-100 text-sm">
          <p className="text-gray-600">{payload[0].name}</p>
          <p className="text-gray-800 font-bold">¥{payload[0].value.toFixed(2)}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-8">📊 月度统计</h2>

      {/* 年月选择 */}
      <div className="flex items-center gap-4 mb-8">
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="px-4 py-2 bg-white rounded-lg border border-gray-200 text-gray-700
                     focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none cursor-pointer"
        >
          {availableYears.map((y) => (
            <option key={y} value={y}>{y}年</option>
          ))}
        </select>
        <div className="flex gap-2">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <button
              key={m}
              onClick={() => setMonth(m)}
              className={`px-3 py-2 rounded-lg text-sm transition-all cursor-pointer
                ${month === m
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
            >
              {m}月
            </button>
          ))}
        </div>
      </div>

      {/* 概要卡片 */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500 mb-1">本月支出</p>
          <p className="text-3xl font-bold text-gray-800">
            ¥{overview.totalExpense.toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500 mb-1">记账笔数</p>
          <p className="text-3xl font-bold text-gray-800">
            {overview.totalCount} <span className="text-sm text-gray-400 font-normal">笔</span>
          </p>
        </div>
      </div>

      {/* 无数据提示 */}
      {overview.totalCount === 0 ? (
        <div className="text-center py-16">
          <span className="text-5xl block mb-4">📊</span>
          <p className="text-gray-400 text-lg">该月还没有记账数据</p>
        </div>
      ) : (
        <>
          {/* 分类占比饼图 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
            <h3 className="text-base font-bold text-gray-800 mb-4">分类占比</h3>
            {pieData.length > 0 ? (
              <div className="flex items-center">
                <div style={{ width: 240, height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {pieData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                            stroke="none"
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* 图例 */}
                <div className="flex-1 grid grid-cols-2 gap-2 pl-4">
                  {overview.categoryStats.map((stat, index) => (
                    <div key={stat.categoryId} className="flex items-center gap-2 text-sm">
                      <span
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-gray-600">
                        {stat.icon} {stat.categoryName}
                      </span>
                      <span className="text-gray-400 text-xs">{stat.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400">暂无数据</p>
            )}
          </div>

          {/* 每日支出趋势 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-base font-bold text-gray-800 mb-4">每日支出趋势</h3>
            {barData.length > 0 ? (
              <div style={{ width: '100%', height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12, fill: '#94a3b8' }}
                      axisLine={{ stroke: '#e2e8f0' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: '#94a3b8' }}
                      axisLine={{ stroke: '#e2e8f0' }}
                      tickLine={false}
                      tickFormatter={(v: number) => `¥${v}`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-gray-400">暂无数据</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
