import type { Category, PrimaryCategory, SecondaryCategory } from '../types'

// ===== 预置分类（系统自带，不可修改/删除） =====

/** 预置一级分类列表 */
const PRESET_PRIMARIES: PrimaryCategory[] = [
  { id: 'food', name: '餐饮', icon: '🍽️', isPreset: true },
  { id: 'transport', name: '交通', icon: '🚗', isPreset: true },
  { id: 'shopping', name: '购物', icon: '🛒', isPreset: true },
  { id: 'housing', name: '居住', icon: '🏠', isPreset: true },
  { id: 'entertainment', name: '娱乐', icon: '🎮', isPreset: true },
  { id: 'medical', name: '医疗', icon: '💊', isPreset: true },
  { id: 'education', name: '教育', icon: '📚', isPreset: true },
  { id: 'communication', name: '通讯', icon: '📱', isPreset: true },
  { id: 'clothing', name: '服饰', icon: '👗', isPreset: true },
  { id: 'others', name: '其他', icon: '💰', isPreset: true },
]

/** 预置二级分类列表 */
const PRESET_SECONDARIES: SecondaryCategory[] = [
  // 餐饮
  { id: 'food-meal', parentId: 'food', name: '早午晚餐', isPreset: true },
  { id: 'food-snack', parentId: 'food', name: '零食饮料', isPreset: true },
  { id: 'food-takeout', parentId: 'food', name: '外卖', isPreset: true },
  { id: 'food-gathering', parentId: 'food', name: '聚餐', isPreset: true },
  // 交通
  { id: 'transport-public', parentId: 'transport', name: '公共交通', isPreset: true },
  { id: 'transport-taxi', parentId: 'transport', name: '打车', isPreset: true },
  { id: 'transport-fuel', parentId: 'transport', name: '加油', isPreset: true },
  { id: 'transport-parking', parentId: 'transport', name: '停车', isPreset: true },
  // 购物
  { id: 'shopping-daily', parentId: 'shopping', name: '日用品', isPreset: true },
  { id: 'shopping-digital', parentId: 'shopping', name: '数码产品', isPreset: true },
  { id: 'shopping-home', parentId: 'shopping', name: '家居', isPreset: true },
  { id: 'shopping-gift', parentId: 'shopping', name: '礼品', isPreset: true },
  // 居住
  { id: 'housing-rent', parentId: 'housing', name: '房租', isPreset: true },
  { id: 'housing-utility', parentId: 'housing', name: '水电煤', isPreset: true },
  { id: 'housing-property', parentId: 'housing', name: '物业', isPreset: true },
  { id: 'housing-repair', parentId: 'housing', name: '维修', isPreset: true },
  // 娱乐
  { id: 'entertainment-movie', parentId: 'entertainment', name: '电影演出', isPreset: true },
  { id: 'entertainment-sport', parentId: 'entertainment', name: '运动健身', isPreset: true },
  { id: 'entertainment-travel', parentId: 'entertainment', name: '旅游', isPreset: true },
  { id: 'entertainment-game', parentId: 'entertainment', name: '游戏', isPreset: true },
  // 医疗
  { id: 'medical-clinic', parentId: 'medical', name: '门诊就医', isPreset: true },
  { id: 'medical-medicine', parentId: 'medical', name: '药品购买', isPreset: true },
  { id: 'medical-checkup', parentId: 'medical', name: '体检', isPreset: true },
  // 教育
  { id: 'education-tuition', parentId: 'education', name: '学费', isPreset: true },
  { id: 'education-book', parentId: 'education', name: '书籍资料', isPreset: true },
  { id: 'education-training', parentId: 'education', name: '培训课程', isPreset: true },
  // 通讯
  { id: 'communication-phone', parentId: 'communication', name: '手机话费', isPreset: true },
  { id: 'communication-internet', parentId: 'communication', name: '宽带', isPreset: true },
  { id: 'communication-delivery', parentId: 'communication', name: '快递邮寄', isPreset: true },
  // 服饰
  { id: 'clothing-clothes', parentId: 'clothing', name: '衣服', isPreset: true },
  { id: 'clothing-shoes', parentId: 'clothing', name: '鞋帽', isPreset: true },
  { id: 'clothing-accessory', parentId: 'clothing', name: '配饰', isPreset: true },
  // 其他
  { id: 'others-income', parentId: 'others', name: '收入', isPreset: true },
  { id: 'others-loan', parentId: 'others', name: '借款还款', isPreset: true },
  { id: 'others-misc', parentId: 'others', name: '其他杂项', isPreset: true },
]

// ===== 用户自建分类存储（localStorage） =====

const USER_PRIMARY_KEY = 'accounting-app-user-primaries'
const USER_SECONDARY_KEY = 'accounting-app-user-secondaries'

function loadUserPrimaries(): PrimaryCategory[] {
  try {
    const data = localStorage.getItem(USER_PRIMARY_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveUserPrimaries(data: PrimaryCategory[]): void {
  localStorage.setItem(USER_PRIMARY_KEY, JSON.stringify(data))
}

function loadUserSecondaries(): SecondaryCategory[] {
  try {
    const data = localStorage.getItem(USER_SECONDARY_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveUserSecondaries(data: SecondaryCategory[]): void {
  localStorage.setItem(USER_SECONDARY_KEY, JSON.stringify(data))
}

// ===== 合并查询（预置 + 用户自建） =====

/** 获取所有一级分类（预置 + 用户自建） */
export function primaryCategories(): PrimaryCategory[] {
  return [...PRESET_PRIMARIES, ...loadUserPrimaries()]
}

/** 获取所有二级分类（预置 + 用户自建） */
export function secondaryCategories(): SecondaryCategory[] {
  return [...PRESET_SECONDARIES, ...loadUserSecondaries()]
}

/** 获取完整分类树 */
export function getCategoryTree(): Category[] {
  return primaryCategories().map((primary) => ({
    primary,
    secondary: secondaryCategories().filter((s) => s.parentId === primary.id),
  }))
}

/** 根据 ID 查找一级分类 */
export function getPrimaryById(id: string): PrimaryCategory | undefined {
  return primaryCategories().find((c) => c.id === id)
}

/** 根据 ID 查找二级分类 */
export function getSecondaryById(id: string): SecondaryCategory | undefined {
  return secondaryCategories().find((c) => c.id === id)
}

/** 获取某个一级分类下的二级分类列表 */
export function getSecondaryByParentId(parentId: string): SecondaryCategory[] {
  return secondaryCategories().filter((c) => c.parentId === parentId)
}

// ===== 用户自建分类 CRUD =====

/** 生成唯一 ID */
function generateId(prefix: string): string {
  return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

/** 检查分类名称是否重复（同一父级下） */
export function isNameDuplicate(name: string, parentId?: string): boolean {
  const all = parentId ? getSecondaryByParentId(parentId) : primaryCategories()
  return all.some((c) => c.name === name)
}

/** 添加用户自建一级分类 */
export function addUserPrimary(name: string, icon: string): PrimaryCategory {
  const userPrimaries = loadUserPrimaries()
  const newCat: PrimaryCategory = {
    id: generateId('up'),
    name,
    icon,
    isPreset: false,
  }
  userPrimaries.push(newCat)
  saveUserPrimaries(userPrimaries)
  return newCat
}

/** 添加用户自建二级分类 */
export function addUserSecondary(parentId: string, name: string): SecondaryCategory {
  const userSecondaries = loadUserSecondaries()
  const newCat: SecondaryCategory = {
    id: generateId('us'),
    parentId,
    name,
    isPreset: false,
  }
  userSecondaries.push(newCat)
  saveUserSecondaries(userSecondaries)
  return newCat
}

/** 修改分类名称（仅限用户自建分类） */
export function updateCategoryName(
  id: string,
  newName: string,
  type: 'primary' | 'secondary'
): boolean {
  if (type === 'primary') {
    const userPrimaries = loadUserPrimaries()
    const index = userPrimaries.findIndex((c) => c.id === id)
    if (index === -1) return false
    userPrimaries[index].name = newName
    saveUserPrimaries(userPrimaries)
    return true
  } else {
    const userSecondaries = loadUserSecondaries()
    const index = userSecondaries.findIndex((c) => c.id === id)
    if (index === -1) return false
    userSecondaries[index].name = newName
    saveUserSecondaries(userSecondaries)
    return true
  }
}

/** 删除用户自建分类（仅限用户自建分类） */
export function deleteUserCategory(
  id: string,
  type: 'primary' | 'secondary'
): boolean {
  if (type === 'primary') {
    const userPrimaries = loadUserPrimaries()
    const filtered = userPrimaries.filter((c) => c.id !== id)
    if (filtered.length === userPrimaries.length) return false
    saveUserPrimaries(filtered)
    // 同时删除该一级分类下的所有用户自建二级分类
    const userSecondaries = loadUserSecondaries().filter((c) => c.parentId !== id)
    saveUserSecondaries(userSecondaries)
    return true
  } else {
    const userSecondaries = loadUserSecondaries()
    const filtered = userSecondaries.filter((c) => c.id !== id)
    if (filtered.length === userSecondaries.length) return false
    saveUserSecondaries(filtered)
    return true
  }
}
