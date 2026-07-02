import type { PageType } from '../types'

interface SidebarProps {
  currentPage: PageType
  onNavigate: (page: PageType) => void
}

const navItems: { id: PageType; label: string; icon: string }[] = [
  { id: 'add', label: '记一笔', icon: '✏️' },
  { id: 'list', label: '账单列表', icon: '📋' },
  { id: 'stats', label: '月度统计', icon: '📊' },
  { id: 'categories', label: '管理分类', icon: '🔧' },
  { id: 'snake', label: '贪吃蛇', icon: '🐍' },
]

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="w-48 bg-white border-r border-gray-200 flex flex-col select-none">
      {/* App Logo / Title */}
      <div className="h-16 flex items-center px-5 border-b border-gray-100">
        <span className="text-xl font-bold text-indigo-600">记账app</span>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const isActive = currentPage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-5 py-3 text-sm transition-colors cursor-pointer
                ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600 font-medium border-r-2 border-indigo-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* 底部版本信息 */}
      <div className="px-5 py-4 text-xs text-gray-400 border-t border-gray-100">
        v1.0.0
      </div>
    </aside>
  )
}
