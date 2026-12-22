import { useState, useEffect } from 'react'

const API = 'http://localhost:8002'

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

const btn = (color = '#f59e0b') => ({
  padding: '10px 20px',
  background: color,
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '0.875rem',
})

const EMPTY = {
  patientName: '', patientEmail: '', doctorName: '',
  specialty: '', appointmentDate: '', notes: '',
}

export default function AppointmentService() {
  const [appointments, setAppointments] = useState([])
  const [form, setForm]   = useState(EMPTY)
  const [message, setMsg] = useState(null)

  const fetchAll = async () => {
    try {
      const r = await fetch(`${API}/appointments`)
      setAppointments(await r.json())
    } catch { setAppointments([]) }
  }

  useEffect(() => { fetchAll() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMsg(null)
    try {
      const r = await fetch(`${API}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!r.ok) throw new Error('Error al crear cita')
      setMsg({ type: 'success', text: 'Cita agendada exitosamente' })
      setForm(EMPTY)
      fetchAll()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  const handleDelete = async (id) => {
    try {
      await fetch(`${API}/appointments/${id}`, { method: 'DELETE' })
      fetchAll()
    } catch {}
  }

  const change = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <div>
      <h2 style={{ color: '#1e293b', marginBottom: '20px' }}>
        Microservicio Java – Citas Médicas
        <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '12px', fontWeight: 400 }}>
          puerto 8002
        </span>
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px' }}>
        {/* Formulario */}
        <div style={card}>
          <h3 style={{ margin: '0 0 16px' }}>Nueva Cita</h3>
          <form onSubmit={handleSubmit}>
            <input style={input} placeholder="Nombre del paciente" value={form.patientName} onChange={change('patientName')} required />
            <input style={input} type="email" placeholder="Email del paciente" value={form.patientEmail} onChange={change('patientEmail')} />
            <input style={input} placeholder="Nombre del doctor" value={form.doctorName} onChange={change('doctorName')} required />
            <input style={input} placeholder="Especialidad" value={form.specialty} onChange={change('specialty')} />
            <input style={input} type="datetime-local" value={form.appointmentDate} onChange={change('appointmentDate')} required />
            <textarea
              style={{ ...input, resize: 'vertical', minHeight: '80px' }}
              placeholder="Notas adicionales"
              value={form.notes}
              onChange={change('notes')}
            />
            <button type="submit" style={btn()}>Agendar Cita</button>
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

        {/* Lista */}
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>Citas registradas ({appointments.length})</h3>
            <button onClick={fetchAll} style={btn('#94a3b8')}>↻</button>
          </div>
          {appointments.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No hay citas agendadas.</p>
          ) : (
            appointments.map(a => (
              <div key={a.id} style={{
                padding: '14px', marginBottom: '10px',
                background: '#fffbeb', borderRadius: '8px',
                border: '1px solid #fde68a',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{a.patientName}</strong>
                  <button onClick={() => handleDelete(a.id)} style={btn('#ef4444')}>✕</button>
                </div>
                <p style={{ margin: '4px 0', color: '#64748b', fontSize: '0.875rem' }}>
                  Dr. {a.doctorName} · {a.specialty}
                </p>
                <p style={{ margin: '4px 0', color: '#64748b', fontSize: '0.8rem' }}>
                  {a.appointmentDate}
                </p>
                {a.notes && <p style={{ margin: '4px 0', fontSize: '0.8rem', color: '#94a3b8' }}>{a.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
