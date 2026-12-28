import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SessionProvider, useSession } from './SessionContext'
import Login from './Login'
import Hangman from './Hangman'
import './styles.css'

function App() {
  const { isLoggedIn } = useSession()
  return (
    <Routes>
      <Route path="/login" element={isLoggedIn ? <Navigate to="/game" replace /> : <Login />} />
      <Route path="/game" element={isLoggedIn ? <Hangman /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to={isLoggedIn ? '/game' : '/login'} replace />} />
    </Routes>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter><SessionProvider><App /></SessionProvider></HashRouter>
  </React.StrictMode>,
)
