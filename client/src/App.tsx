import { Outlet } from 'react-router-dom'
import './App.css'

const App = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Outlet />
    </div>
  )
}

export default App
