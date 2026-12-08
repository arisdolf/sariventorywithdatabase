import { useState, useRef } from 'react'
import Empty from '../components/Empty'
import Receipt from '../components/Receipt'
import { Modal, usePaymentMethods } from '../components/PaymentMethods'
import { api } from '../services/api'
import { peso } from '../utils/format'

export default function NewSale({ D, run, toast, cart, setCart, user, setView }) {
  const [sel, setSel] = useState('')
  const [sq, setSq] = useState('')
  const [saving, setSaving] = useState(false)
  const lock = useRef(false)
  const [open, setOpen] = useState(false)
  const [cq, setCq] = useState(1)
  const [method, setMethod] = useState('cash')
  const [paid, setPaid] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [methods, , loaded] = usePaymentMethods(toast)
  const [flash, setFlash] = useState(false)
  const canEdit = (user?.perms || []).includes('team')
  const current = methods.find(m => m.key === method)

  // Open Settings, then scroll to the Payment methods section
  const goToPayments = () => {
    setView('settings')
    setTimeout(() => document.getElementById('payment-methods')?.scrollIntoView({ block: 'start' }), 60)
  }

  const pick = D.products.filter(p => p.qty > 0 &&
    (p.name + ' ' + (p.code || '')).toLowerCase().includes((sel ? '' : sq).trim().toLowerCase()))
  const byCode = c => c.trim() && D.products.find(p => p.code && p.code.toLowerCase() === c.trim().toLowerCase())
  const choose = p => { setSel(String(p.id)); setSq(p.name); setOpen(false) }
  const cartTotal = cart.reduce((a, c) => a + c.price * c.qty, 0)
  const change = (+paid || 0) - cartTotal

  const add = (p, n) => {
    const c = cart.find(i => i.id === p.id), have = (c?.qty || 0) + n
    if (have > p.qty) return toast('Only ' + p.qty + ' in stock')
    setCart(c ? cart.map(i => i.id === p.id ? { ...i, qty: have } : i) : [...cart, { id: p.id, name: p.name, code: p.code, price: p.price, qty: n }])
    setSel(''); setSq(''); setCq(1); setOpen(false)
  }

  const addToCart = () => {
    const p = D.products.find(i => i.id === +sel) || byCode(sq) || (sq.trim() && pick.length === 1 ? pick[0] : null)
    if (!p) return toast('Search and pick a product first')
    add(p, Math.max(1, +cq || 1))
  }

  const checkout = async () => {
    if (lock.current) return
    if (method !== 'cash' && !current) return toast('Pick a payment method')
    if (method === 'cash' && (paid === '' || Math.round(+paid * 100) < Math.round(cartTotal * 100))) {
      return toast('Cash received is less than the total')
    }
    lock.current = true; setSaving(true)
    let res
    try {
      const ok = await run(async () => {
        res = await api('/sales', 'POST', {
          items: cart.map(c => ({ id: c.id, qty: c.qty })),
          method,
          amount_paid: method === 'cash' ? +paid : null,
        })
      }, 'Sale completed')
      if (ok) {
        setReceipt({
          store: user?.store, id: res.order_no, cashier: user?.name,
          at: new Date().toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' }),
          items: res.items, total: res.total, method, paid: res.paid,
        })
        setCart([]); setPaid(''); setMethod('cash')
      }
    } finally { lock.current = false; setSaving(false) }
  }

  return (
    <>
      <h1>New sale</h1><p className="sub">Pick items, then complete the sale. Stock updates automatically.</p>
      <div className="bar">
        <div className="pick" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
          <input placeholder="Search a product or scan its barcode" value={sq} autoComplete="off"
            onFocus={() => setOpen(true)}
            onChange={e => { setSq(e.target.value); setSel(''); setOpen(true) }}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                const hit = byCode(sq)
                if (hit) return add(hit, Math.max(1, +cq || 1))
                if (pick[0]) choose(pick[0])
              }
            }} />
          <button type="button" className="caret" aria-label="Show all products" onClick={() => setOpen(o => !o)}>▾</button>
          {open && <ul className="opts" onMouseDown={e => e.preventDefault()}>
            {pick.length
              ? pick.map(p => <li key={p.id}><button type="button" onClick={() => choose(p)}>
                <span className="sale-option-copy"><b>{p.name}</b><small>{p.code ? `Barcode: ${p.code}` : 'No barcode set'}</small></span>
                <small>{peso(p.price)} · {p.qty} left</small>
              </button></li>)
              : <li className="none">No matching products</li>}
          </ul>}
        </div>
        <input type="number" min="1" value={cq} onChange={e => setCq(e.target.value)} style={{ width: 90 }} />
        <button className="btn" onClick={addToCart}>Add to sale</button>
      </div>
      <div className="tw">{cart.length ? <table><thead><tr><th>Item</th><th>Qty</th><th>Subtotal</th><th></th></tr></thead><tbody>
        {cart.map(c => <tr key={c.id}><td className="main">{c.name}{c.code && <small className="sale-barcode">Barcode: {c.code}</small>}</td><td data-label="Qty">{c.qty}</td><td data-label="Subtotal">{peso(c.price * c.qty)}</td><td className="act"><button className="btn ghost sm" onClick={() => setCart(cart.filter(c2 => c2.id !== c.id))}>Remove</button></td></tr>)}
      </tbody></table> : <Empty>The sale is empty. Add a product above.</Empty>}</div>

      <div className="tot">Total: {peso(cartTotal)}</div>

      {canEdit && loaded && methods.length === 0 && (
        <button type="button" className="btn ghost" style={{ display: 'block', marginBottom: 14 }} onClick={goToPayments}>Add payment method</button>
      )}

      {cart.length > 0 && (
        <div className="card" style={{ marginBottom: 14, maxWidth: 520 }}>
          <h3>Payment</h3>
          <div className="bar" style={{ marginBottom: 10, flexWrap: 'wrap' }}>
            {[{ key: 'cash', label: 'Cash' }, ...methods].map(m => (
              <button key={m.key} type="button" className={'btn sm ' + (method === m.key ? '' : 'ghost')} onClick={() => setMethod(m.key)}>{m.label}</button>
            ))}
          </div>
          {current?.qr && <button type="button" className="btn" onClick={() => setFlash(true)}>Flash QR code</button>}
          {method === 'cash' && <>
            <label>Cash received (₱)</label>
            <div className="bar" style={{ marginBottom: 6 }}>
              <input type="number" min="0" step="any" inputMode="decimal" value={paid}
                onChange={e => setPaid(e.target.value)} style={{ flex: 1 }} />
              <button type="button" className="btn ghost" onClick={() => setPaid(String(cartTotal))}>Exact</button>
            </div>
            <div style={{ fontWeight: 600, color: change < 0 ? 'var(--bad)' : 'var(--acc)' }}>
              {paid === '' ? 'Enter the cash received'
                : change < 0 ? 'Short by ' + peso(-change)
                  : 'Change: ' + peso(change)}
            </div>
          </>}
        </div>
      )}

      <button className="btn" disabled={!cart.length || saving} onClick={checkout}>{saving ? 'Saving…' : 'Complete sale'}</button>
      {flash && current?.qr && <Modal onClose={() => setFlash(false)}>
        <h2 style={{ textAlign: 'center', marginTop: 0 }}>{current.label}: {peso(cartTotal)}</h2>
        <img src={current.qr} alt={`${current.label} QR code`} style={{ display: 'block', width: '100%', maxHeight: '65dvh', objectFit: 'contain', background: '#fff' }} />
      </Modal>}
      {receipt && <Receipt r={receipt} onClose={() => setReceipt(null)} />}
    </>
  )
}