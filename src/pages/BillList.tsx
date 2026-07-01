import { useState, useMemo } from 'react'
import { getAllBills, deleteBill } from '../data/db'
import { getPrimaryById, getSecondaryById, primaryCategories as getPrimaryCategories } from '../data/categories'
import type { BillRecord } from '../types'

export default function BillList() {
  const [refreshKey, setRefreshKey] = useState(0)
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  // 获取账单数据
  const bills = useMemo(() => {
    // refreshKey 变化时重新获取
    void refreshKey
    const allBills = getAllBills()
    if (filterCategory === 'all') return allBills
    return allBills.filter((b) => b.primaryCategoryId === filterCategory)
  }, [refreshKey, filterCategory])

  // 处理删除
  const handleDelete = (id: string) => {
    deleteBill(id)
    setRefreshKey((k) => k + 1)
    setDeleteConfirm(null)
  }

  // 格式化金额
  const formatAmount = (amount: number) => {
    return `¥${amount.toFixed(2)}`
  }

  // 格式化日期显示
  const formatDate = (dateStr: string) => {
    const parts = dateStr.split('-')
    return `${parts[1]}月${parts[2]}日`
  }

  // 按日期分组
  const groupedBills = useMemo(() => {
    const groups = new Map<string, BillRecord[]>()
    bills.forEach((bill) => {
      const existing = groups.get(bill.date) || []
      existing.push(bill)
      groups.set(bill.date, existing)
    })
    return Array.from(groups.entries())
  }, [bills])

  // 计算总计
  const totalAmount = useMemo(() => {
    return bills.reduce((sum, b) => sum + b.amount, 0)
  }, [bills])

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-800">📋 账单列表</h2>
        {bills.length > 0 && (
          <span className="text-sm text-gray-500">
            共 {bills.length} 笔，合计{' '}
            <span className="text-indigo-600 font-bold text-base">{formatAmount(totalAmount)}</span>
          </span>
        )}
      </div>

      {/* 分类筛选 */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilterCategory('all')}
          className={`px-3 py-1.5 rounded-full text-sm transition-all cursor-pointer
            ${filterCategory === 'all'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
        >
          全部
        </button>
        {getPrimaryCategories().map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilterCategory(cat.id)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition-all cursor-pointer
              ${filterCategory === cat.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* 账单列表 */}
      {groupedBills.length === 0 ? (
        <div className="text-center py-20">
          <span className="text-5xl block mb-4">📭</span>
          <p className="text-gray-400 text-lg">
            {filterCategory === 'all' ? '还没有账单，快去记一笔吧！' : '该分类下没有账单'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedBills.map(([date, dayBills]) => {
            const dayTotal = dayBills.reduce((sum, b) => sum + b.amount, 0)
            const dayOfWeek = new Date(date).toLocaleDateString('zh-CN', { weekday: 'short' })

            return (
              <div key={date}>
                {/* 日期标题 */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-800">
                      {formatDate(date)}
                    </span>
                    <span className="text-xs text-gray-400">{dayOfWeek}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    小计：{formatAmount(dayTotal)}
                  </span>
                </div>

                {/* 当天账单 */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  {dayBills.map((bill, index) => {
                    const primary = getPrimaryById(bill.primaryCategoryId)
                    const secondary = getSecondaryById(bill.secondaryCategoryId)

                    return (
                      <div
                        key={bill.id}
                        className={`flex items-center gap-4 px-5 py-4 ${
                          index !== dayBills.length - 1 ? 'border-b border-gray-50' : ''
                        }`}
                      >
                        {/* 分类图标 */}
                        <span className="text-2xl flex-shrink-0">{primary?.icon || '❓'}</span>

                        {/* 分类与备注 */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-800">
                              {primary?.name}
                            </span>
                            <span className="text-xs text-gray-400">·</span>
                            <span className="text-xs text-gray-500">{secondary?.name}</span>
                          </div>
                          {bill.note && (
                            <p className="text-xs text-gray-400 mt-0.5 truncate">{bill.note}</p>
                          )}
                        </div>

                        {/* 金额 */}
                        <span className="text-base font-bold text-gray-800 flex-shrink-0">
                          {formatAmount(bill.amount)}
                        </span>

                        {/* 删除按钮 */}
                        <div className="flex-shrink-0">
                          {deleteConfirm === bill.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(bill.id)}
                                className="px-2 py-1 text-xs bg-red-500 text-white rounded cursor-pointer"
                              >
                                确认
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                className="px-2 py-1 text-xs bg-gray-200 text-gray-600 rounded cursor-pointer"
                              >
                                取消
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(bill.id)}
                              className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer text-sm"
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
