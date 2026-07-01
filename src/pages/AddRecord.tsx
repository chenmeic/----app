import { useState } from 'react'
import { primaryCategories as getPrimaryCategories, getSecondaryByParentId, getPrimaryById, getSecondaryById } from '../data/categories'
import { addBill } from '../data/db'
import type { BillFormData } from '../types'

export default function AddRecord() {
  // 表单状态
  const [amount, setAmount] = useState('')
  const [primaryId, setPrimaryId] = useState('food')
  const [secondaryId, setSecondaryId] = useState('food-meal')
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [note, setNote] = useState('')

  // 提交状态
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // 当前可选的二级分类
  const secondaryList = getSecondaryByParentId(primaryId)

  // 切换一级分类时，自动选中第一个二级分类
  const handlePrimaryChange = (newPrimaryId: string) => {
    setPrimaryId(newPrimaryId)
    const list = getSecondaryByParentId(newPrimaryId)
    if (list.length > 0) {
      setSecondaryId(list[0].id)
    }
  }

  // 提交表单
  const handleSubmit = async () => {
    // 校验
    const amountNum = parseFloat(amount)
    if (isNaN(amountNum) || amountNum <= 0) {
      setMessage({ type: 'error', text: '请输入有效的金额' })
      return
    }
    if (amountNum > 9999999) {
      setMessage({ type: 'error', text: '金额不能超过 9,999,999' })
      return
    }

    setSaving(true)
    setMessage(null)

    try {
      const formData: BillFormData = {
        amount: Math.round(amountNum * 100) / 100, // 保留两位小数
        primaryCategoryId: primaryId,
        secondaryCategoryId: secondaryId,
        date,
        note: note.trim(),
      }

      addBill(formData)

      // 成功：重置表单
      setAmount('')
      setNote('')
      setDate(new Date().toISOString().split('T')[0])
      setMessage({ type: 'success', text: '记账成功！' })
    } catch {
      setMessage({ type: 'error', text: '保存失败，请重试' })
    } finally {
      setSaving(false)
      // 3秒后自动清除提示
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const primaryCat = getPrimaryById(primaryId)
  const secondaryCat = getSecondaryById(secondaryId)

  return (
    <div className="max-w-lg mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-8">✏️ 记一笔</h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
        {/* 金额输入 */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">金额</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">¥</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="w-full pl-8 pr-4 py-3 text-2xl font-bold text-gray-800 bg-gray-50 rounded-lg
                         border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100
                         outline-none transition-all"
              autoFocus
            />
          </div>
        </div>

        {/* 一级分类选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">分类</label>
          <div className="grid grid-cols-5 gap-2">
            {getPrimaryCategories().map((cat) => (
              <button
                key={cat.id}
                onClick={() => handlePrimaryChange(cat.id)}
                className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg text-xs transition-all cursor-pointer
                  ${
                    primaryId === cat.id
                      ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-300'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }
                `}
              >
                <span className="text-xl">{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 二级分类选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">
            子分类
            {primaryCat && <span className="text-gray-400 ml-1">- {primaryCat.name}</span>}
          </label>
          <div className="flex flex-wrap gap-2">
            {secondaryList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSecondaryId(cat.id)}
                className={`px-3 py-1.5 rounded-full text-sm transition-all cursor-pointer
                  ${
                    secondaryId === cat.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }
                `}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* 日期选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">日期</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="w-full px-4 py-2.5 bg-gray-50 rounded-lg border border-gray-200
                       focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none
                       text-gray-700 transition-all"
          />
        </div>

        {/* 备注 */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">
            备注 <span className="text-gray-400 font-normal">（可选）</span>
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="添加备注..."
            maxLength={100}
            className="w-full px-4 py-2.5 bg-gray-50 rounded-lg border border-gray-200
                       focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none
                       text-gray-700 transition-all"
          />
        </div>

        {/* 已选分类预览 */}
        <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-lg text-sm text-gray-600">
          <span>已选：</span>
          <span className="text-lg">{primaryCat?.icon}</span>
          <span className="font-medium">{primaryCat?.name}</span>
          <span className="text-gray-400">→</span>
          <span>{secondaryCat?.name}</span>
        </div>

        {/* 提示消息 */}
        {message && (
          <div
            className={`px-4 py-3 rounded-lg text-sm font-medium ${
              message.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* 保存按钮 */}
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="w-full py-3 bg-indigo-600 text-white font-medium rounded-lg
                     hover:bg-indigo-700 active:bg-indigo-800 transition-colors
                     disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {saving ? '保存中...' : '保存账单'}
        </button>
      </div>
    </div>
  )
}
