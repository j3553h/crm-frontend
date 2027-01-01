import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Customers from './pages/Customers'
import Companies from './pages/Companies'
import Activities from './pages/Activities'
import './App.css'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
    isActive
      ? 'bg-slate-900 text-white'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <nav className="bg-white border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-2">
            <span className="text-lg font-semibold mr-6">CRM</span>
            <NavLink to="/" end className={navLinkClass}>Customers</NavLink>
            <NavLink to="/companies" className={navLinkClass}>Companies</NavLink>
            <NavLink to="/activities" className={navLinkClass}>Activities</NavLink>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Customers />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/activities" element={<Activities />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App