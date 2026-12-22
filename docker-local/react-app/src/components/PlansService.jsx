import { useState, useEffect } from 'react'

const API = 'http://localhost:8003'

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

const btn = (color = '#10b981') => ({
  padding: '10px 20px',
  background: color,
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '0.875rem',
})

export default function PlansService() {
  const [plans, setPlans]         = useState([])
  const [purchases, setPurchases] = useState([])
  const [buyForm, setBuyForm]     = useState({ plan_id: '', user_name: '', user_email: '' })
  const [newPlan, setNewPlan]     = useState({ name: '', description: '', price: '', duration: '' })
  const [message, setMsg]         = useState(null)
  const [tab, setTab]             = useState('plans')

  const fetchPlans = async () => {
    try { setPlans(await (await fetch(`${API}/plans`)).json()) } catch { setPlans([]) }
  }
  const fetchPurchases = async () => {
    try { setPurchases(await (await fetch(`${API}/purchases`)).json()) } catch { setPurchases([]) }
  }

  useEffect(() => { fetchPlans(); fetchPurchases() }, [])

  const handleBuy = async (e) => {
    e.preventDefault()
    setMsg(null)
    try {
      const r = await fetch(`${API}/purchases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...buyForm, plan_id: Number(buyForm.plan_id) }),
      })
      if (!r.ok) throw new Error('Error al comprar el plan')
      setMsg({ type: 'success', text: 'Plan comprado exitosamente' })
      setBuyForm({ plan_id: '', user_name: '', user_email: '' })
      fetchPurchases()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  const handleAddPlan = async (e) => {
    e.preventDefault()
    setMsg(null)
    try {
      const r = await fetch(`${API}/plans`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newPlan, price: Number(newPlan.price) }),
      })
      if (!r.ok) throw new Error('Error al crear el plan')
      setMsg({ type: 'success', text: 'Plan creado' })
      setNewPlan({ name: '', description: '', price: '', duration: '' })
      fetchPlans()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  const changeB = (k) => (e) => setBuyForm({ ...buyForm, [k]: e.target.value })
  const changeP = (k) => (e) => setNewPlan({ ...newPlan, [k]: e.target.value })

  return (
    <div>
      <h2 style={{ color: '#1e293b', marginBottom: '20px' }}>
        Microservicio Go – Planes de Servicio
        <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '12px', fontWeight: 400 }}>
          puerto 8003
        </span>
      </h2>

      {/* Planes disponibles */}
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0 }}>Planes disponibles</h3>
          <button onClick={fetchPlans} style={btn('#94a3b8')}>↻</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
          {plans.map(p => (
            <div key={p.id} style={{
              padding: '16px', borderRadius: '10px',
              background: '#f0fdf4', border: '1px solid #86efac',
              textAlign: 'center',
            }}>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: '#166534' }}>{p.name}</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', margin: '6px 0' }}>{p.description}</div>
              <div style={{ fontWeight: 700, fontSize: '1.25rem', color: '#10b981' }}>${p.price}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{p.duration}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Comprar plan */}
        <div style={card}>
          <h3 style={{ margin: '0 0 16px' }}>Comprar un Plan</h3>
          <form onSubmit={handleBuy}>
            <select style={input} value={buyForm.plan_id} onChange={changeB('plan_id')} required>
              <option value="">— Selecciona un plan —</option>
              {plans.map(p => (
                <option key={p.id} value={p.id}>{p.name} (${p.price})</option>
              ))}
            </select>
            <input style={input} placeholder="Tu nombre" value={buyForm.user_name} onChange={changeB('user_name')} required />
            <input style={input} type="email" placeholder="Tu email" value={buyForm.user_email} onChange={changeB('user_email')} required />
            <button type="submit" style={btn()}>Comprar Plan</button>
          </form>
          {message && (
            <div style={{
              marginTop: '12px', padding: '12px', borderRadius: '8px',
              background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
              color: message.type === 'success' ? '#065f46' : '#991b1b',
            }}>
              {message.text}
            </div>
          )}
        </div>

        {/* Agregar plan */}
        <div style={card}>
          <h3 style={{ margin: '0 0 16px' }}>Agregar Nuevo Plan</h3>
          <form onSubmit={handleAddPlan}>
            <input style={input} placeholder="Nombre del plan" value={newPlan.name} onChange={changeP('name')} required />
            <input style={input} placeholder="Descripción" value={newPlan.description} onChange={changeP('description')} />
            <input style={input} type="number" step="0.01" placeholder="Precio" value={newPlan.price} onChange={changeP('price')} required />
            <input style={input} placeholder="Duración (ej: 1 mes)" value={newPlan.duration} onChange={changeP('duration')} />
            <button type="submit" style={btn('#6366f1')}>Crear Plan</button>
          </form>
        </div>
      </div>

      {/* Historial de compras */}
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0 }}>Historial de Compras ({purchases.length})</h3>
          <button onClick={fetchPurchases} style={btn('#94a3b8')}>↻</button>
        </div>
        {purchases.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>No hay compras registradas.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['#', 'Plan', 'Usuario', 'Email', 'Fecha'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: '#475569' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {purchases.map(p => (
                <tr key={p.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '8px 12px', color: '#94a3b8' }}>{p.id}</td>
                  <td style={{ padding: '8px 12px', fontWeight: 600, color: '#10b981' }}>{p.plan_name}</td>
                  <td style={{ padding: '8px 12px' }}>{p.user_name}</td>
                  <td style={{ padding: '8px 12px', color: '#64748b' }}>{p.user_email}</td>
                  <td style={{ padding: '8px 12px', color: '#94a3b8', fontSize: '0.8rem' }}>{p.purchase_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
