import { useState } from 'react'
import type { PageType } from './types'
import Sidebar from './components/Sidebar'
import AddRecord from './pages/AddRecord'
import BillList from './pages/BillList'
import Statistics from './pages/Statistics'
import CategoryManager from './pages/CategoryManager'
import SnakeGame from './pages/SnakeGame'

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('add')

  const renderPage = () => {
    switch (currentPage) {
      case 'add':
        return <AddRecord />
      case 'list':
        return <BillList />
      case 'stats':
        return <Statistics />
      case 'categories':
        return <CategoryManager />
      case 'snake':
        return <SnakeGame />
      default:
        return <AddRecord />
    }
  }

  return (
    <div className="flex h-full w-full">
      {/* 左侧边栏导航 */}
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      {/* 右侧主内容区 */}
      <main className="flex-1 overflow-y-auto p-8">{renderPage()}</main>
    </div>
  )
}
