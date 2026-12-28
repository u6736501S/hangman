import { useState } from 'react'
import { useSession } from './SessionContext'

export default function Login() {
  const { login } = useSession()
  const [name, setName] = useState('')
  const submit = (e) => {
    e.preventDefault()
    if (name.trim()) login(name.trim())
  }
  return (
    <main className="panel login">
      <form onSubmit={submit}>
        <label>Username <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} autoFocus required /></label>
        <button>Login</button>
      </form>
    </main>
  )
}
