import { useState } from 'react'
import {
  primaryCategories as getPrimaryCategories,
  secondaryCategories as getSecondaryCategories,
  addUserPrimary,
  addUserSecondary,
  updateCategoryName,
  deleteUserCategory,
  isNameDuplicate,
} from '../data/categories'
import type { PrimaryCategory, SecondaryCategory } from '../types'

// 预置图标供用户选择
const ICON_OPTIONS = ['🍽️', '🚗', '🛒', '🏠', '🎮', '💊', '📚', '📱', '👗', '💰', '🐱', '✈️', '🎵', '🏀', '☕', '🎂', '💻', '🌿', '🎁', '🏥']

export default function CategoryManager() {
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedPrimary, setSelectedPrimary] = useState<string | null>(null)

  // 新增一级分类表单
  const [newPrimaryName, setNewPrimaryName] = useState('')
  const [newPrimaryIcon, setNewPrimaryIcon] = useState('📌')

  // 新增二级分类表单
  const [newSecParent, setNewSecParent] = useState('')
  const [newSecName, setNewSecName] = useState('')

  // 编辑状态
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  // 消息提示
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const showMsg = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 2500)
  }

  const refresh = () => setRefreshKey((k) => k + 1)

  const primaries = getPrimaryCategories()
  const secondaries = getSecondaryCategories()
  const selectedPrimaryCat = primaries.find((p) => p.id === selectedPrimary)
  const filteredSecondaries = selectedPrimary
    ? secondaries.filter((s) => s.parentId === selectedPrimary)
    : []

  // ===== 一级分类操作 =====

  const handleAddPrimary = () => {
    const name = newPrimaryName.trim()
    if (!name) {
      showMsg('error', '请输入分类名称')
      return
    }
    if (name.length > 10) {
      showMsg('error', '分类名称不能超过10个字')
      return
    }
    if (isNameDuplicate(name)) {
      showMsg('error', '该分类名称已存在')
      return
    }
    addUserPrimary(name, newPrimaryIcon)
    setNewPrimaryName('')
    setNewPrimaryIcon('📌')
    showMsg('success', `已添加「${name}」`)
    refresh()
  }

  const handleEditPrimary = (cat: PrimaryCategory) => {
    if (cat.isPreset) return
    setEditingId(cat.id)
    setEditName(cat.name)
  }

  const handleSaveEditPrimary = (id: string) => {
    const name = editName.trim()
    if (!name) {
      showMsg('error', '分类名称不能为空')
      return
    }
    if (name.length > 10) {
      showMsg('error', '分类名称不能超过10个字')
      return
    }
    if (isNameDuplicate(name)) {
      showMsg('error', '该分类名称已存在')
      return
    }
    updateCategoryName(id, name, 'primary')
    setEditingId(null)
    setEditName('')
    showMsg('success', '分类名称已更新')
    refresh()
  }

  const handleDeletePrimary = (cat: PrimaryCategory) => {
    if (cat.isPreset) return
    deleteUserCategory(cat.id, 'primary')
    if (selectedPrimary === cat.id) setSelectedPrimary(null)
    showMsg('success', `已删除「${cat.name}」`)
    refresh()
  }

  // ===== 二级分类操作 =====

  const handleAddSecondary = () => {
    const parentId = newSecParent || (selectedPrimary ?? '')
    const name = newSecName.trim()
    if (!parentId) {
      showMsg('error', '请先选择所属一级分类')
      return
    }
    if (!name) {
      showMsg('error', '请输入子分类名称')
      return
    }
    if (name.length > 10) {
      showMsg('error', '子分类名称不能超过10个字')
      return
    }
    if (isNameDuplicate(name, parentId)) {
      showMsg('error', '该一级分类下已存在同名子分类')
      return
    }
    addUserSecondary(parentId, name)
    setNewSecName('')
    showMsg('success', `已添加「${name}」`)
    refresh()
  }

  const handleEditSecondary = (cat: SecondaryCategory) => {
    if (cat.isPreset) return
    setEditingId(cat.id)
    setEditName(cat.name)
  }

  const handleSaveEditSecondary = (id: string, parentId: string) => {
    const name = editName.trim()
    if (!name) {
      showMsg('error', '子分类名称不能为空')
      return
    }
    if (name.length > 10) {
      showMsg('error', '子分类名称不能超过10个字')
      return
    }
    if (isNameDuplicate(name, parentId)) {
      showMsg('error', '该一级分类下已存在同名子分类')
      return
    }
    updateCategoryName(id, name, 'secondary')
    setEditingId(null)
    setEditName('')
    showMsg('success', '子分类名称已更新')
    refresh()
  }

  const handleDeleteSecondary = (cat: SecondaryCategory) => {
    if (cat.isPreset) return
    deleteUserCategory(cat.id, 'secondary')
    showMsg('success', `已删除「${cat.name}」`)
    refresh()
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">🔧 管理分类</h2>
      <p className="text-sm text-gray-400 mb-8">
        预置分类 🔒 锁定不可修改，你可以自由添加、修改自己的分类
      </p>

      {/* 消息提示 */}
      {message && (
        <div
          className={`mb-6 px-4 py-3 rounded-lg text-sm font-medium ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        {/* ===== 左栏：一级分类 ===== */}
        <div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-base font-bold text-gray-800 mb-4">一级分类</h3>

            <div className="space-y-1 mb-4">
              {primaries.map((cat) => (
                <div
                  key={cat.id}
                  onClick={() => setSelectedPrimary(cat.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-all
                    ${selectedPrimary === cat.id
                      ? 'bg-indigo-50 ring-1 ring-indigo-200'
                      : 'hover:bg-gray-50'
                    }`}
                >
                  <span className="text-lg">{cat.icon}</span>

                  {/* 编辑模式 */}
                  {editingId === cat.id ? (
                    <div className="flex items-center gap-1 flex-1" onClick={(e) => e.stopPropagation()}>
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-1 px-2 py-1 text-sm border border-indigo-300 rounded outline-none focus:ring-1 focus:ring-indigo-300"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEditPrimary(cat.id)
                          if (e.key === 'Escape') setEditingId(null)
                        }}
                      />
                      <button onClick={() => handleSaveEditPrimary(cat.id)} className="text-green-600 text-xs px-1 cursor-pointer">✓</button>
                      <button onClick={() => setEditingId(null)} className="text-gray-400 text-xs px-1 cursor-pointer">✕</button>
                    </div>
                  ) : (
                    <>
                      <span className="flex-1 text-sm text-gray-700">{cat.name}</span>
                      {cat.isPreset ? (
                        <span className="text-xs text-gray-300" title="预置分类，不可修改">🔒</span>
                      ) : (
                        <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleEditPrimary(cat)}
                            className="text-gray-400 hover:text-indigo-500 text-xs px-1 cursor-pointer"
                            title="修改名称"
                          >✏️</button>
                          <button
                            onClick={() => handleDeletePrimary(cat)}
                            className="text-gray-400 hover:text-red-500 text-xs px-1 cursor-pointer"
                            title="删除分类"
                          >🗑️</button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>

            {/* 新增一级分类表单 */}
            <div className="border-t border-gray-100 pt-4">
              <p className="text-xs font-medium text-gray-500 mb-3">＋ 新增一级分类</p>
              <div className="flex gap-2 mb-3 flex-wrap">
                {ICON_OPTIONS.map((icon) => (
                  <button
                    key={icon}
                    onClick={() => setNewPrimaryIcon(icon)}
                    className={`w-8 h-8 flex items-center justify-center rounded text-lg cursor-pointer
                      ${newPrimaryIcon === icon ? 'bg-indigo-100 ring-2 ring-indigo-300' : 'hover:bg-gray-100'}`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newPrimaryName}
                  onChange={(e) => setNewPrimaryName(e.target.value)}
                  placeholder="分类名称"
                  maxLength={10}
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-indigo-400"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddPrimary() }}
                />
                <button
                  onClick={handleAddPrimary}
                  className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 cursor-pointer"
                >
                  添加
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ===== 右栏：二级分类 ===== */}
        <div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-base font-bold text-gray-800 mb-4">
              二级分类
              {selectedPrimaryCat && (
                <span className="text-sm font-normal text-gray-400 ml-2">
                  ← {selectedPrimaryCat.icon} {selectedPrimaryCat.name}
                </span>
              )}
            </h3>

            {!selectedPrimary ? (
              <p className="text-sm text-gray-400 py-8 text-center">← 点击左侧一级分类查看</p>
            ) : filteredSecondaries.length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">该分类下暂无子分类</p>
            ) : (
              <div className="space-y-1 mb-4">
                {filteredSecondaries.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-gray-50"
                  >
                    <span className="text-sm text-gray-400">└</span>

                    {/* 编辑模式 */}
                    {editingId === cat.id ? (
                      <div className="flex items-center gap-1 flex-1">
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="flex-1 px-2 py-1 text-sm border border-indigo-300 rounded outline-none focus:ring-1 focus:ring-indigo-300"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEditSecondary(cat.id, cat.parentId)
                            if (e.key === 'Escape') setEditingId(null)
                          }}
                        />
                        <button onClick={() => handleSaveEditSecondary(cat.id, cat.parentId)} className="text-green-600 text-xs px-1 cursor-pointer">✓</button>
                        <button onClick={() => setEditingId(null)} className="text-gray-400 text-xs px-1 cursor-pointer">✕</button>
                      </div>
                    ) : (
                      <>
                        <span className="flex-1 text-sm text-gray-700">{cat.name}</span>
                        {cat.isPreset ? (
                          <span className="text-xs text-gray-300" title="预置分类，不可修改">🔒</span>
                        ) : (
                          <div className="flex items-center gap-0.5">
                            <button
                              onClick={() => handleEditSecondary(cat)}
                              className="text-gray-400 hover:text-indigo-500 text-xs px-1 cursor-pointer"
                              title="修改名称"
                            >✏️</button>
                            <button
                              onClick={() => handleDeleteSecondary(cat)}
                              className="text-gray-400 hover:text-red-500 text-xs px-1 cursor-pointer"
                              title="删除子分类"
                            >🗑️</button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 新增二级分类表单 */}
            {selectedPrimary && (
              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-medium text-gray-500 mb-3">＋ 新增子分类</p>
                <div className="flex gap-2">
                  <input
                    value={newSecName}
                    onChange={(e) => setNewSecName(e.target.value)}
                    placeholder="子分类名称"
                    maxLength={10}
                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-indigo-400"
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddSecondary() }}
                  />
                  <button
                    onClick={handleAddSecondary}
                    className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 cursor-pointer"
                  >
                    添加
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
