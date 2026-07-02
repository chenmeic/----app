// ===== 费用分类类型 =====

/** 一级分类 */
export interface PrimaryCategory {
  id: string
  name: string
  icon: string
  isPreset: boolean // true=系统预置（不可删除/改名），false=用户自建
}

/** 二级分类 */
export interface SecondaryCategory {
  id: string
  parentId: string // 所属一级分类的 id
  name: string
  isPreset: boolean // true=系统预置（不可删除/改名），false=用户自建
}

/** 完整分类信息 */
export interface Category {
  primary: PrimaryCategory
  secondary: SecondaryCategory[]
}

// ===== 账单记录类型 =====

/** 单条记账记录 */
export interface BillRecord {
  id: string
  amount: number // 金额（单位：元）
  primaryCategoryId: string // 一级分类 id
  secondaryCategoryId: string // 二级分类 id
  date: string // 日期 YYYY-MM-DD
  note?: string // 备注（可选）
  createdAt: string // 创建时间 ISO 字符串
}

/** 新建账单的表单数据 */
export interface BillFormData {
  amount: number
  primaryCategoryId: string
  secondaryCategoryId: string
  date: string
  note: string
}

// ===== 统计类型 =====

/** 分类统计 */
export interface CategoryStat {
  categoryId: string
  categoryName: string
  icon: string
  totalAmount: number
  percentage: number // 百分比 0-100
  count: number // 笔数
}

/** 每日支出统计 */
export interface DailyStat {
  date: string
  totalAmount: number
  count: number
}

/** 月度统计概览 */
export interface MonthlyOverview {
  totalExpense: number
  totalCount: number
  categoryStats: CategoryStat[]
  dailyStats: DailyStat[]
}

// ===== 页面导航类型 =====

export type PageType = 'add' | 'list' | 'stats' | 'categories' | 'snake'
