import { useState, useEffect } from 'react'

const API = 'http://localhost:8001'

const card = {
  background: '#fff',
  borderRadius: '12px',
  padding: '24px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  marginBottom: '24px',
}

const input = {
  width: '100%',
  padding: '10px 14px',
  border: '1px solid #cbd5e1',
  borderRadius: '8px',
  fontSize: '0.9rem',
  marginBottom: '12px',
  boxSizing: 'border-box',
}

const btn = (color = '#3b82f6') => ({
  padding: '10px 24px',
  background: color,
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '0.9rem',
  marginRight: '8px',
})

export default function AuthService() {
  const [mode, setMode]       = useState('login')   // 'login' | 'register'
  const [form, setForm]       = useState({ username: '', email: '', password: '' })
  const [message, setMessage] = useState(null)
  const [users, setUsers]     = useState([])

  const fetchUsers = async () => {
    try {
      const r = await fetch(`${API}/users`)
      setUsers(await r.json())
    } catch { setUsers([]) }
  }

  useEffect(() => { fetchUsers() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    try {
      const body = mode === 'login'
        ? { username: form.username, password: form.password }
        : { username: form.username, email: form.email, password: form.password }

      const r = await fetch(`${API}/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.detail || 'Error')
      setMessage({ type: 'success', text: data.message })
      setForm({ username: '', email: '', password: '' })
      fetchUsers()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  const change = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <div>
      <h2 style={{ color: '#1e293b', marginBottom: '20px' }}>
        Microservicio Python – Autenticación
        <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '12px', fontWeight: 400 }}>
          puerto 8001
        </span>
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Formulario */}
        <div style={card}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => setMode(m)} style={btn(mode === m ? '#3b82f6' : '#94a3b8')}>
                {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <input style={input} placeholder="Usuario" value={form.username} onChange={change('username')} required />
            {mode === 'register' && (
              <input style={input} type="email" placeholder="Email" value={form.email} onChange={change('email')} required />
            )}
            <input style={input} type="password" placeholder="Contraseña" value={form.password} onChange={change('password')} required />
            <button type="submit" style={btn()}>
              {mode === 'login' ? 'Entrar' : 'Crear cuenta'}
            </button>
          </form>

          {message && (
            <div style={{
              marginTop: '16px', padding: '12px', borderRadius: '8px',
              background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
              color: message.type === 'success' ? '#065f46' : '#991b1b',
            }}>
              {message.text}
            </div>
          )}
        </div>

        {/* Lista de usuarios */}
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>Usuarios registrados</h3>
            <button onClick={fetchUsers} style={btn('#64748b')}>↻ Actualizar</button>
          </div>
          {users.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No hay usuarios registrados.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['ID', 'Usuario', 'Email'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: '#475569' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '8px 12px', color: '#94a3b8' }}>{u.id}</td>
                    <td style={{ padding: '8px 12px', fontWeight: 600 }}>{u.username}</td>
                    <td style={{ padding: '8px 12px', color: '#64748b' }}>{u.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
