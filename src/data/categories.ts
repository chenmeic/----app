import type { Category, PrimaryCategory, SecondaryCategory } from '../types'

/** 一级分类列表 */
export const primaryCategories: PrimaryCategory[] = [
  { id: 'food', name: '餐饮', icon: '🍽️' },
  { id: 'transport', name: '交通', icon: '🚗' },
  { id: 'shopping', name: '购物', icon: '🛒' },
  { id: 'housing', name: '居住', icon: '🏠' },
  { id: 'entertainment', name: '娱乐', icon: '🎮' },
  { id: 'medical', name: '医疗', icon: '💊' },
  { id: 'education', name: '教育', icon: '📚' },
  { id: 'communication', name: '通讯', icon: '📱' },
  { id: 'clothing', name: '服饰', icon: '👗' },
  { id: 'others', name: '其他', icon: '💰' },
]

/** 二级分类列表（按一级分类分组） */
export const secondaryCategories: SecondaryCategory[] = [
  // 餐饮
  { id: 'food-meal', parentId: 'food', name: '早午晚餐' },
  { id: 'food-snack', parentId: 'food', name: '零食饮料' },
  { id: 'food-takeout', parentId: 'food', name: '外卖' },
  { id: 'food-gathering', parentId: 'food', name: '聚餐' },
  // 交通
  { id: 'transport-public', parentId: 'transport', name: '公共交通' },
  { id: 'transport-taxi', parentId: 'transport', name: '打车' },
  { id: 'transport-fuel', parentId: 'transport', name: '加油' },
  { id: 'transport-parking', parentId: 'transport', name: '停车' },
  // 购物
  { id: 'shopping-daily', parentId: 'shopping', name: '日用品' },
  { id: 'shopping-digital', parentId: 'shopping', name: '数码产品' },
  { id: 'shopping-home', parentId: 'shopping', name: '家居' },
  { id: 'shopping-gift', parentId: 'shopping', name: '礼品' },
  // 居住
  { id: 'housing-rent', parentId: 'housing', name: '房租' },
  { id: 'housing-utility', parentId: 'housing', name: '水电煤' },
  { id: 'housing-property', parentId: 'housing', name: '物业' },
  { id: 'housing-repair', parentId: 'housing', name: '维修' },
  // 娱乐
  { id: 'entertainment-movie', parentId: 'entertainment', name: '电影演出' },
  { id: 'entertainment-sport', parentId: 'entertainment', name: '运动健身' },
  { id: 'entertainment-travel', parentId: 'entertainment', name: '旅游' },
  { id: 'entertainment-game', parentId: 'entertainment', name: '游戏' },
  // 医疗
  { id: 'medical-clinic', parentId: 'medical', name: '门诊就医' },
  { id: 'medical-medicine', parentId: 'medical', name: '药品购买' },
  { id: 'medical-checkup', parentId: 'medical', name: '体检' },
  // 教育
  { id: 'education-tuition', parentId: 'education', name: '学费' },
  { id: 'education-book', parentId: 'education', name: '书籍资料' },
  { id: 'education-training', parentId: 'education', name: '培训课程' },
  // 通讯
  { id: 'communication-phone', parentId: 'communication', name: '手机话费' },
  { id: 'communication-internet', parentId: 'communication', name: '宽带' },
  { id: 'communication-delivery', parentId: 'communication', name: '快递邮寄' },
  // 服饰
  { id: 'clothing-clothes', parentId: 'clothing', name: '衣服' },
  { id: 'clothing-shoes', parentId: 'clothing', name: '鞋帽' },
  { id: 'clothing-accessory', parentId: 'clothing', name: '配饰' },
  // 其他
  { id: 'others-income', parentId: 'others', name: '收入' },
  { id: 'others-loan', parentId: 'others', name: '借款还款' },
  { id: 'others-misc', parentId: 'others', name: '其他杂项' },
]

/** 获取完整分类树（一级分类 + 对应的二级分类） */
export function getCategoryTree(): Category[] {
  return primaryCategories.map((primary) => ({
    primary,
    secondary: secondaryCategories.filter((s) => s.parentId === primary.id),
  }))
}

/** 根据 ID 查找一级分类 */
export function getPrimaryById(id: string): PrimaryCategory | undefined {
  return primaryCategories.find((c) => c.id === id)
}

/** 根据 ID 查找二级分类 */
export function getSecondaryById(id: string): SecondaryCategory | undefined {
  return secondaryCategories.find((c) => c.id === id)
}

/** 获取某个一级分类下的二级分类列表 */
export function getSecondaryByParentId(parentId: string): SecondaryCategory[] {
  return secondaryCategories.filter((c) => c.parentId === parentId)
}
