import { createContext, useContext, useState } from 'react'

const KEY = 'hangman.username'
const SessionContext = createContext(null)

export function SessionProvider({ children }) {
  const [username, setUsername] = useState(() => localStorage.getItem(KEY) || '')
  const login = (name) => { localStorage.setItem(KEY, name); setUsername(name) }
  const logout = () => { localStorage.removeItem(KEY); setUsername('') }
  return (
    <SessionContext.Provider value={{ username, isLoggedIn: username !== '', login, logout }}>
      {children}
    </SessionContext.Provider>
  )
}

export const useSession = () => useContext(SessionContext)
