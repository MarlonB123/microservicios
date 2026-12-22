import { useState, useEffect } from 'react'

// ── Estilos base ─────────────────────────────────────────
const S = {
  page:    { minHeight: '100vh', background: '#f5f6fa', fontFamily: 'Segoe UI, Arial, sans-serif', color: '#222' },
  header:  { background: '#2d3e50', color: '#fff', padding: '18px 32px' },
  hTitle:  { margin: 0, fontSize: '1.5rem', fontWeight: 700 },
  hSub:    { margin: '4px 0 0', fontSize: '0.85rem', color: '#aec6d8' },
  tabs:    { display: 'flex', gap: 0, background: '#fff', borderBottom: '2px solid #e0e0e0', padding: '0 32px' },
  tab:     (active) => ({
    padding: '12px 24px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600,
    border: 'none', background: 'none', borderBottom: active ? '2px solid #2d3e50' : '2px solid transparent',
    color: active ? '#2d3e50' : '#888', marginBottom: '-2px', transition: 'all 0.15s'
  }),
  body:    { padding: '28px 32px', maxWidth: '900px', margin: '0 auto' },
  card:    { background: '#fff', borderRadius: '8px', padding: '22px', marginBottom: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  label:   { display: 'block', fontSize: '0.8rem', color: '#666', marginBottom: '4px', fontWeight: 600 },
  input:   { width: '100%', padding: '8px 12px', border: '1px solid #d0d0d0', borderRadius: '5px', fontSize: '0.9rem', boxSizing: 'border-box', marginBottom: '12px' },
  row:     { display: 'grid', gap: '12px' },
  btn:     (c='#2d3e50') => ({ padding: '9px 22px', background: c, color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }),
  alert:   (ok) => ({ padding: '9px 14px', borderRadius: '5px', marginTop: '10px', fontSize: '0.875rem', background: ok ? '#e8f5e9' : '#fdecea', color: ok ? '#2e7d32' : '#c62828' }),
  table:   { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  th:      { padding: '9px 12px', background: '#f0f0f0', textAlign: 'left', fontWeight: 600, color: '#444' },
  td:      { padding: '8px 12px', borderTop: '1px solid #ebebeb' },
  section: { marginBottom: '8px', fontSize: '0.95rem', fontWeight: 700, color: '#2d3e50' },
  empty:   { color: '#aaa', fontSize: '0.875rem', padding: '10px 0' },
}

// ── Python ─────────────────────────────────────────────
function PythonService() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [msg, setMsg]   = useState(null)
  const [users, setUsers] = useState([])
  const API = 'http://localhost:8001'

  const loadUsers = () => fetch(`${API}/users`).then(r => r.json()).then(setUsers).catch(() => {})
  useEffect(() => { loadUsers() }, [])

  const submit = async e => {
    e.preventDefault(); setMsg(null)
    const body = mode === 'login' ? { username: form.username, password: form.password } : form
    const r = await fetch(`${API}/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await r.json()
    setMsg({ ok: r.ok, text: r.ok ? (mode === 'login' ? `Bienvenido, ${d.username}` : d.message) : d.detail })
    if (r.ok && mode === 'register') { setForm({ username: '', email: '', password: '' }); loadUsers() }
  }

  const f = k => e => setForm({ ...form, [k]: e.target.value })

  return (
    <>
      <div style={S.card}>
        <p style={S.section}>Autenticación de usuarios</p>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          {['login', 'register'].map(m => (
            <button key={m} onClick={() => { setMode(m); setMsg(null) }}
              style={{ ...S.btn(mode === m ? '#2d3e50' : '#e0e0e0'), color: mode === m ? '#fff' : '#555' }}>
              {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
            </button>
          ))}
        </div>
        <form onSubmit={submit}>
          <div style={{ ...S.row, gridTemplateColumns: mode === 'register' ? '1fr 1fr 1fr auto' : '1fr 1fr auto' }}>
            <div>
              <label style={S.label}>Usuario</label>
              <input style={S.input} value={form.username} onChange={f('username')} required />
            </div>
            {mode === 'register' && (
              <div>
                <label style={S.label}>Email</label>
                <input style={S.input} type="email" value={form.email} onChange={f('email')} required />
              </div>
            )}
            <div>
              <label style={S.label}>Contraseña</label>
              <input style={S.input} type="password" value={form.password} onChange={f('password')} required />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '12px' }}>
              <button type="submit" style={S.btn()}>
                {mode === 'login' ? 'Entrar' : 'Crear'}
              </button>
            </div>
          </div>
        </form>
        {msg && <div style={S.alert(msg.ok)}>{msg.text}</div>}
      </div>

      <div style={S.card}>
        <p style={S.section}>Usuarios registrados</p>
        {users.length === 0
          ? <p style={S.empty}>No hay usuarios aún.</p>
          : <table style={S.table}>
              <thead><tr><th style={S.th}>ID</th><th style={S.th}>Usuario</th><th style={S.th}>Email</th></tr></thead>
              <tbody>{users.map(u => (
                <tr key={u.id}><td style={S.td}>{u.id}</td><td style={S.td}>{u.username}</td><td style={S.td}>{u.email}</td></tr>
              ))}</tbody>
            </table>
        }
      </div>
    </>
  )
}

// ── Java ──────────────────────────────────────────────
function JavaService() {
  const [form, setForm] = useState({ patientName: '', doctorName: '', appointmentDate: '', notes: '' })
  const [citas, setCitas] = useState([])
  const [msg, setMsg] = useState(null)
  const API = 'http://localhost:8002'

  const loadCitas = () => fetch(`${API}/appointments`).then(r => r.json()).then(setCitas).catch(() => {})
  useEffect(() => { loadCitas() }, [])

  const submit = async e => {
    e.preventDefault(); setMsg(null)
    try {
      const r = await fetch(`${API}/appointments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (r.ok) { setMsg({ ok: true, text: 'Cita agendada correctamente' }); setForm({ patientName: '', doctorName: '', appointmentDate: '', notes: '' }); loadCitas() }
      else { const txt = await r.text(); setMsg({ ok: false, text: `Error ${r.status}: ${txt}` }) }
    } catch (err) { setMsg({ ok: false, text: `No se pudo conectar al servicio Java (${err.message})` }) }
  }

  const eliminar = id => fetch(`${API}/appointments/${id}`, { method: 'DELETE' }).then(loadCitas)
  const f = k => e => setForm({ ...form, [k]: e.target.value })

  return (
    <>
      <div style={S.card}>
        <p style={S.section}>Nueva cita médica</p>
        <form onSubmit={submit}>
          <div style={{ ...S.row, gridTemplateColumns: '1fr 1fr' }}>
            <div><label style={S.label}>Nombre del paciente</label><input style={S.input} value={form.patientName} onChange={f('patientName')} required /></div>
            <div><label style={S.label}>Nombre del doctor</label><input style={S.input} value={form.doctorName} onChange={f('doctorName')} required /></div>
            <div><label style={S.label}>Fecha y hora</label><input style={S.input} type="datetime-local" value={form.appointmentDate} onChange={f('appointmentDate')} required /></div>
            <div><label style={S.label}>Motivo / notas</label><input style={S.input} value={form.notes} onChange={f('notes')} /></div>
          </div>
          <button type="submit" style={S.btn()}>Agendar cita</button>
        </form>
        {msg && <div style={S.alert(msg.ok)}>{msg.text}</div>}
      </div>

      <div style={S.card}>
        <p style={S.section}>Citas registradas</p>
        {citas.length === 0
          ? <p style={S.empty}>No hay citas registradas.</p>
          : <table style={S.table}>
              <thead><tr><th style={S.th}>Paciente</th><th style={S.th}>Doctor</th><th style={S.th}>Fecha</th><th style={S.th}>Motivo</th><th style={S.th}></th></tr></thead>
              <tbody>{citas.map(c => (
                <tr key={c.id}>
                  <td style={S.td}>{c.patientName}</td><td style={S.td}>{c.doctorName}</td>
                  <td style={S.td}>{c.appointmentDate}</td><td style={S.td}>{c.notes}</td>
                  <td style={S.td}><button onClick={() => eliminar(c.id)} style={S.btn('#c62828')}>Eliminar</button></td>
                </tr>
              ))}</tbody>
            </table>
        }
      </div>
    </>
  )
}

// ── Go ────────────────────────────────────────────────
function GoService() {
  const [planes, setPlanes] = useState([])
  const [compras, setCompras] = useState([])
  const [plan, setPlan] = useState({ name: '', description: '', price: '', duration: '' })
  const [compra, setCompra] = useState({ plan_id: '', user_name: '', user_email: '' })
  const [msg, setMsg] = useState(null)
  const API = 'http://localhost:8003'

  const loadPlanes  = () => fetch(`${API}/plans`).then(r => r.json()).then(setPlanes).catch(() => {})
  const loadCompras = () => fetch(`${API}/purchases`).then(r => r.json()).then(setCompras).catch(() => {})
  useEffect(() => { loadPlanes(); loadCompras() }, [])

  const crearPlan = async e => {
    e.preventDefault(); setMsg(null)
    try {
      const r = await fetch(`${API}/plans`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...plan, price: Number(plan.price) }) })
      if (r.ok) { setMsg({ ok: true, text: 'Plan creado' }); setPlan({ name: '', description: '', price: '', duration: '' }); loadPlanes() }
      else setMsg({ ok: false, text: 'Error al crear el plan' })
    } catch (err) { setMsg({ ok: false, text: `Error de conexión: ${err.message}` }) }
  }

  const comprarPlan = async e => {
    e.preventDefault(); setMsg(null)
    try {
      const r = await fetch(`${API}/purchases`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...compra, plan_id: Number(compra.plan_id) }) })
      if (r.ok) { setMsg({ ok: true, text: 'Plan comprado exitosamente' }); setCompra({ plan_id: '', user_name: '', user_email: '' }); loadCompras() }
      else setMsg({ ok: false, text: 'Error al comprar el plan' })
    } catch (err) { setMsg({ ok: false, text: `Error de conexión: ${err.message}` }) }
  }

  const fp = k => e => setPlan({ ...plan, [k]: e.target.value })
  const fc = k => e => setCompra({ ...compra, [k]: e.target.value })

  return (
    <>
      <div style={S.card}>
        <p style={S.section}>Planes disponibles</p>
        {planes.length === 0
          ? <p style={S.empty}>No hay planes registrados.</p>
          : <table style={S.table}>
              <thead><tr><th style={S.th}>Nombre</th><th style={S.th}>Descripción</th><th style={S.th}>Precio</th><th style={S.th}>Duración</th></tr></thead>
              <tbody>{planes.map(p => (
                <tr key={p.id}><td style={S.td}>{p.name}</td><td style={S.td}>{p.description}</td><td style={S.td}>${p.price}</td><td style={S.td}>{p.duration}</td></tr>
              ))}</tbody>
            </table>
        }
      </div>

      <div style={{ ...S.row, gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div style={S.card}>
          <p style={S.section}>Registrar plan</p>
          <form onSubmit={crearPlan}>
            <label style={S.label}>Nombre</label><input style={S.input} value={plan.name} onChange={fp('name')} required />
            <label style={S.label}>Descripción</label><input style={S.input} value={plan.description} onChange={fp('description')} />
            <label style={S.label}>Precio</label><input style={S.input} type="number" step="0.01" value={plan.price} onChange={fp('price')} required />
            <label style={S.label}>Duración</label><input style={S.input} value={plan.duration} onChange={fp('duration')} />
            <button type="submit" style={S.btn()}>Crear plan</button>
          </form>
        </div>

        <div style={S.card}>
          <p style={S.section}>Comprar plan</p>
          <form onSubmit={comprarPlan}>
            <label style={S.label}>Plan</label>
            <select style={S.input} value={compra.plan_id} onChange={fc('plan_id')} required>
              <option value="">-- Selecciona --</option>
              {planes.map(p => <option key={p.id} value={p.id}>{p.name} (${p.price})</option>)}
            </select>
            <label style={S.label}>Tu nombre</label><input style={S.input} value={compra.user_name} onChange={fc('user_name')} required />
            <label style={S.label}>Tu email</label><input style={S.input} type="email" value={compra.user_email} onChange={fc('user_email')} required />
            <button type="submit" style={S.btn('#1a6e3c')}>Comprar</button>
          </form>
        </div>
      </div>

      {msg && <div style={S.alert(msg.ok)}>{msg.text}</div>}

      <div style={S.card}>
        <p style={S.section}>Historial de compras</p>
        {compras.length === 0
          ? <p style={S.empty}>No hay compras registradas.</p>
          : <table style={S.table}>
              <thead><tr><th style={S.th}>Plan</th><th style={S.th}>Usuario</th><th style={S.th}>Email</th><th style={S.th}>Fecha</th></tr></thead>
              <tbody>{compras.map(c => (
                <tr key={c.id}><td style={S.td}>{c.plan_name}</td><td style={S.td}>{c.user_name}</td><td style={S.td}>{c.user_email}</td><td style={S.td}>{c.purchase_date}</td></tr>
              ))}</tbody>
            </table>
        }
      </div>
    </>
  )
}

// ── App principal ─────────────────────────────────────
const TABS = [
  { id: 'python', label: 'Python – Usuarios (8001)' },
  { id: 'java',   label: 'Java – Citas (8002)' },
  { id: 'go',     label: 'Go – Planes (8003)' },
]

export default function App() {
  const [tab, setTab] = useState('python')
  return (
    <div style={S.page}>
      <div style={S.header}>
        <h1 style={S.hTitle}>Arquitectura de Microservicios en Docker</h1>
        <p style={S.hSub}>Aplicación React con tres microservicios independientes: Python · Java · Go</p>
      </div>
      <div style={S.tabs}>
        {TABS.map(t => (
          <button key={t.id} style={S.tab(tab === t.id)} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>
      <div style={S.body}>
        {tab === 'python' && <PythonService />}
        {tab === 'java'   && <JavaService />}
        {tab === 'go'     && <GoService />}
      </div>
    </div>
  )
}
