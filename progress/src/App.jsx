import { useState } from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import Cohorts from './pages/Cohorts'
import Courses from './pages/Courses'
import Students from './pages/Students'

const APP_PASSWORD = 'forkun2026'

function PasswordGate({ children }) {
  const [authorized, setAuthorized] = useState(() => {
    return typeof window !== 'undefined' && localStorage.getItem('genba_progress_auth') === 'ok'
  })
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  if (authorized) {
    return children
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (value === APP_PASSWORD) {
      localStorage.setItem('genba_progress_auth', 'ok')
      setAuthorized(true)
      setError(false)
    } else {
      setError(true)
    }
  }

  return (
    <div className="password-gate">
      <form className="password-card" onSubmit={handleSubmit}>
        <h1>Genba Progress Dashboard</h1>
        <p className="password-subtitle">Enter password to continue</p>
        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Password"
          autoFocus
        />
        {error && <span className="password-error">Incorrect password</span>}
        <button type="submit" className="password-button">Enter</button>
      </form>
    </div>
  )
}

export default function App() {
  console.log('🎯 GENBA PROGRESS DASHBOARD - App loaded')
  console.log('📡 Firebase Project:', import.meta.env.VITE_FIREBASE_PROJECT_ID || 'Not configured (using mock data)')
  return (
    <PasswordGate>
      <HashRouter>
        <div className="app-layout">
          <Sidebar />
          <main className="content">
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/cohorts" element={<Cohorts />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/students" element={<Students />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </PasswordGate>
  )
}
