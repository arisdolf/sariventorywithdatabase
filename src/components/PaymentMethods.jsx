import { useEffect, useRef, useState } from 'react'
import { api } from '../services/api'

export function usePaymentMethods(toast) {
  const [list, setList] = useState([])
  const [loaded, setLoaded] = useState(false)
  useEffect(() => { api('/payment-methods').then(x => { setList(x); setLoaded(true) }).catch(x => toast(x.message)) }, [])
  return [list, setList, loaded]
}

// Shrinks the picture so it saves quickly but stays scannable
async function shrink(file) {
  const img = await createImageBitmap(file)
  const k = Math.min(1, 900 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
  const g = c.getContext('2d')
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height)
  g.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.9)
}

export function Modal({ onClose, children }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  return (
    <dialog ref={ref} onClose={onClose} className="card" style={{ width: 'min(94vw, 520px)', maxHeight: '94dvh', color: 'var(--text)' }}>
      {children}
      <button type="button" className="btn ghost" style={{ width: '100%', marginTop: 12 }} onClick={() => ref.current.close()}>Close</button>
    </dialog>
  )
}

export function PaymentManager({ list, setList, run, toast, canEdit }) {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)

  const save = async (path, verb, body, msg) => {
    setBusy(true)
    const ok = await run(async () => setList(await api(path, verb, body)), msg)
    setBusy(false)
    return ok
  }
  const add = async e => {
    e.preventDefault()
    if (await save('/payment-methods', 'POST', { label: name.trim() }, 'Payment method added')) setName('')
  }
  const upload = async (m, e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      await save(`/payment-methods/${m.id}`, 'PUT', { qr: await shrink(file) }, 'QR code saved')
    } catch { toast('Could not read that picture. Try a JPG or PNG.') }
  }

  return (
    <>
      {list.map(m => (
        <div className="row2" key={m.id} style={{ gap: 10, flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {m.qr && <img src={m.qr} alt={`${m.label} QR code`} width="44" height="44" style={{ objectFit: 'contain' }} />}
            <span><b>{m.label}</b><br /><small style={{ color: 'var(--mute)' }}>{m.qr ? 'QR code added' : 'No QR code'}</small></span>
          </span>
          {canEdit && <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <label className="btn ghost sm" style={{ margin: 0 }}>
              {m.qr ? 'Change QR' : 'Upload QR'}
              <input type="file" accept="image/*" hidden disabled={busy} onChange={e => upload(m, e)} />
            </label>
            {m.qr && <button type="button" className="btn ghost sm" disabled={busy} onClick={() => save(`/payment-methods/${m.id}`, 'PUT', { qr: null }, 'QR code removed')}>Remove QR</button>}
            <button type="button" className="btn danger sm" disabled={busy}
              onClick={() => window.confirm(`Delete ${m.label}? Past sales are not changed.`) && save(`/payment-methods/${m.id}`, 'DELETE', undefined, 'Payment method deleted')}>Delete</button>
          </span>}
        </div>
      ))}
      {canEdit
        ? <form className="bar" onSubmit={add} style={{ margin: '12px 0 0' }}>
          <input placeholder="New method, e.g. GoTyme" maxLength={20} value={name} onChange={e => setName(e.target.value)} style={{ flex: 1 }} />
          <button className="btn" disabled={busy || !name.trim()}>Add method</button>
        </form>
        : <p style={{ color: 'var(--mute)' }}>Only the store owner can change these.</p>}
    </>
  )
}