import type { BillRecord, BillFormData, MonthlyOverview, CategoryStat, DailyStat } from '../types'
import { getPrimaryById, getSecondaryById } from './categories'

// ===== 数据库初始化 =====

// 使用 localStorage 作为轻量存储（后续可迁移到 SQLite）
const STORAGE_KEY = 'accounting-app-bills'

function getBills(): BillRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveBills(bills: BillRecord[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bills))
}

// ===== 账单 CRUD 操作 =====

/** 生成唯一 ID */
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

/** 添加一条账单 */
export function addBill(form: BillFormData): BillRecord {
  const record: BillRecord = {
    id: generateId(),
    amount: form.amount,
    primaryCategoryId: form.primaryCategoryId,
    secondaryCategoryId: form.secondaryCategoryId,
    date: form.date,
    note: form.note || undefined,
    createdAt: new Date().toISOString(),
  }

  const bills = getBills()
  bills.unshift(record)
  saveBills(bills)

  return record
}

/** 获取所有账单（按日期倒序） */
export function getAllBills(): BillRecord[] {
  const bills = getBills()
  return bills.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date)
    return b.createdAt.localeCompare(a.createdAt)
  })
}

/** 按分类筛选账单 */
export function getBillsByCategory(
  primaryCategoryId?: string,
  secondaryCategoryId?: string
): BillRecord[] {
  let bills = getAllBills()
  if (primaryCategoryId) {
    bills = bills.filter((b) => b.primaryCategoryId === primaryCategoryId)
  }
  if (secondaryCategoryId) {
    bills = bills.filter((b) => b.secondaryCategoryId === secondaryCategoryId)
  }
  return bills
}

/** 删除账单 */
export function deleteBill(id: string): boolean {
  const bills = getBills()
  const index = bills.findIndex((b) => b.id === id)
  if (index === -1) return false
  bills.splice(index, 1)
  saveBills(bills)
  return true
}

/** 获取单条账单 */
export function getBillById(id: string): BillRecord | undefined {
  return getBills().find((b) => b.id === id)
}

// ===== 统计功能 =====

/** 获取指定月份的统计概览 */
export function getMonthlyOverview(year: number, month: number): MonthlyOverview {
  const bills = getAllBills()
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}`

  // 筛选当月账单
  const monthBills = bills.filter((b) => b.date.startsWith(monthPrefix))
  const totalExpense = monthBills.reduce((sum, b) => sum + b.amount, 0)
  const totalCount = monthBills.length

  // 按一级分类统计
  const categoryMap = new Map<string, { total: number; count: number }>()
  monthBills.forEach((b) => {
    const existing = categoryMap.get(b.primaryCategoryId) || { total: 0, count: 0 }
    existing.total += b.amount
    existing.count += 1
    categoryMap.set(b.primaryCategoryId, existing)
  })

  const categoryStats: CategoryStat[] = Array.from(categoryMap.entries())
    .map(([catId, data]) => {
      const cat = getPrimaryById(catId)
      return {
        categoryId: catId,
        categoryName: cat?.name || '未知',
        icon: cat?.icon || '❓',
        totalAmount: Math.round(data.total * 100) / 100,
        percentage: totalExpense > 0 ? Math.round((data.total / totalExpense) * 10000) / 100 : 0,
        count: data.count,
      }
    })
    .sort((a, b) => b.totalAmount - a.totalAmount)

  // 按日统计
  const dailyMap = new Map<string, { total: number; count: number }>()
  monthBills.forEach((b) => {
    const existing = dailyMap.get(b.date) || { total: 0, count: 0 }
    existing.total += b.amount
    existing.count += 1
    dailyMap.set(b.date, existing)
  })

  const dailyStats: DailyStat[] = Array.from(dailyMap.entries())
    .map(([date, data]) => ({
      date,
      totalAmount: Math.round(data.total * 100) / 100,
      count: data.count,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))

  return {
    totalExpense: Math.round(totalExpense * 100) / 100,
    totalCount,
    categoryStats,
    dailyStats,
  }
}

/** 获取可选的年份列表（从数据中提取） */
export function getAvailableYears(): number[] {
  const bills = getBills()
  const years = new Set<number>()
  bills.forEach((b) => {
    const year = parseInt(b.date.split('-')[0], 10)
    if (!isNaN(year)) years.add(year)
  })
  // 至少包含今年
  years.add(new Date().getFullYear())
  return Array.from(years).sort((a, b) => b - a)
}
