import { useState } from 'react'
import Empty from '../components/Empty'
import StatusPill from '../components/StatusPill'
import Categories from '../components/Categories'
import HomemadeProduct from './HomemadeProduct'
import FilterModal from '../components/FilterModal'
import { api } from '../services/api'
import { peso, UNITS, isMass, unitLabel, BASE, r2, nice } from '../utils/format'
import { useConfirm } from '../components/Confirm'
import SearchSelect from '../components/SearchSelect'

const MARKUP = 0.3 // minimum profit on top of cost (30%) — change to taste
const minPrice = c => Math.ceil(+(c * (1 + MARKUP) * 100).toFixed(6)) / 100

const soldText = p => p.sold_by === 'pack' ? `Pack of ${p.pack_qty} pcs`
  : p.sold_by === 'box' ? `Box of ${p.pack_qty} ${p.box_contains === 'pack' ? 'packs' : 'pcs'}` : ''

const kindOf = p => p.is_homemade ? 'homemade' : p.is_repacked ? 'repacked' : 'regular'
const TYPES = [['regular', 'Regular'], ['repacked', 'Repacked goods'], ['homemade', 'Homemade']]

// Works out cost, size and minimum price of one repack from the bulk details
const repack = v => {
  const B = +v.bulk_price, S = +v.bulk_size, N = Math.round(+v.divisions)
  if (!(B > 0 && S > 0 && N >= 1)) return null
  const [size, unit] = nice(S * BASE[v.bulk_unit] / N, isMass(v.bulk_unit))
  return { cost: B / N, min: Math.ceil(B / N * 100) / 100, size, unit, N }
}

export default function Products({ D, run, setModal, user }) {
  const ask = useConfirm()
 const [tab, setTab] = useState('list')
const [menu, setMenu] = useState(false)

  const [q, setQ] = useState('')
const [f, setF] = useState({ cat: [], type: [] })
const [showFilter, setShowFilter] = useState(false)
const nFilters = f.cat.length + f.type.length
  const [showCats, setShowCats] = useState(false)
  const [showArch, setShowArch] = useState(false)
  const costs = user?.perms?.includes('costs')
  const cats = D.categories || []
 
  const list = D.products.filter(p =>
  (p.name.toLowerCase().includes(q.toLowerCase()) || (p.code || '').toLowerCase().includes(q.toLowerCase())) &&
  (!f.cat.length || f.cat.includes(p.cat || '__none')) &&
  (!f.type.length || f.type.includes(kindOf(p)))
)

  const form = (p, kind = 'regular') => {
  const rp = !p && kind === 'repacked'
  setModal({
    title: p ? 'Edit product' : rp ? 'Add repacked goods' : 'Add product',
    fields: [
      ...(rp ? [
        { n: 'bulk_price', l: 'Price you paid for the whole bulk (₱)', t: 'number', req: 1 },
        { n: 'bulk_size', u: 'bulk_unit', amt: 1, l: 'Total amount in the bulk', opts: UNITS, uv: 'kg', req: 1 },
        { n: 'divisions', l: 'How many repacks will you make?', t: 'number', req: 1 },
        {
          n: '_info', note: v => {
            const r = repack(v)
            return r ? ['note', `Each repack: ${r.size} ${unitLabel(r.unit)}. Cost per repack: ${peso(r.cost)}. Minimum selling price: ${peso(r.min)}.`] : null
          }
        },
      ] : []),
      { n: 'name', l: 'Product name', v: p?.name, req: 1 },
      { n: 'description', l: 'Description (optional)', v: p?.description },
      { n: 'code', l: 'Product code / barcode (optional)', v: p?.code },
      ...(!rp ? [{
        n: 'size_value', u: 'size_unit', amt: 1, l: 'Size per item (optional)', v: p?.size_value, uv: p?.size_unit || 'g',
        opts: [['mg', 'mg'], ['g', 'g'], ['kg', 'kg'], ['ml', 'ml'], ['l', 'L']]
      }] : []),
      { n: 'cat', l: 'Category', opts: [['', 'No category'], ...cats.map(c => c.name)], v: p?.cat },
      ...(costs && !rp ? [{ n: 'cost_price', l: 'Capital / cost per item (₱)', t: 'number', v: p?.cost_price ?? 0, req: 1 }] : []),
      {
        n: 'price', l: 'Selling price (₱)', t: 'number', v: p?.price, req: 1,
        ph: v => {
          if (rp) { const r = repack(v); return r ? String(r.min) : '' }
          return +v.cost_price > 0 ? String(minPrice(+v.cost_price)) : ''
        }
      },
      ...(!rp && costs ? [{
        n: '_minprice', note: v => {
          const c = +v.cost_price
          if (!(c > 0)) return null
          const m = minPrice(c), s = +v.price
          if (v.price !== '' && s > 0) {
            if (s < c) return ['bad', `Your price is below your capital. You would lose ${peso(c - s)} on every item.`]
            if (s < m) return ['warn', `You earn only ${peso(s - c)} per item. Sell at least ${peso(m)} for a proper profit.`]
            return ['note', `You earn ${peso(s - c)} per item.`]
          }
          return ['note', `Bought at ${peso(c)}? Sell it for at least ${peso(m)} to earn ${peso(m - c)} per item.`]
        }
      }] : []),
      ...(rp ? [{
        n: '_warn', note: v => {
          const r = repack(v), s = +v.price
          if (!r || v.price === '' || !s) return null
          if (s < r.min) return ['bad', `Your price is below the minimum of ${peso(r.min)}. You would lose ${peso(r.min - s)} on every repack.`]
          if (s === r.min) return ['warn', 'You would earn nothing on each repack. Add a little profit.']
          return ['note', `You earn ${peso(s - r.cost)} per repack. Selling all ${r.N} earns ${peso((s - r.cost) * r.N)}.`]
        }
      }] : []),
      { n: 'low_stock', l: 'Warn me when stock is at or below', t: 'number', v: p?.low_stock ?? 10, req: 1 },
    ],
    save: v => {
      const r = rp ? repack(v) : null
      if (rp && !r) return run(() => Promise.reject(new Error('Fill in the bulk price, amount and number of repacks')), '')
      const body = r
        ? { ...v, sold_by: 'piece', pack_qty: '', box_contains: '', cost_price: r2(r.cost), size_value: r.size, size_unit: r.unit, is_repacked: true }
        : { ...v, sold_by: p?.sold_by ?? 'piece', pack_qty: p?.pack_qty ?? '', box_contains: p?.box_contains ?? '', size_unit: v.size_value ? v.size_unit : '' }
      return run(() => p ? api('/products/' + p.id, 'PUT', body) : api('/products', 'POST', body), 'Product saved')
    },
  })
}

  const remove = async p => {
    if (await ask({ title: 'Delete product?', message: `“${p.name}” will be hidden. You can restore it from the Deleted list.`, confirmText: 'Delete', danger: true }))
      run(() => api('/products/' + p.id, 'DELETE'), 'Product deleted')
  }
  const restore = p => run(() => api('/products/' + p.id + '/restore', 'POST'), 'Product restored')

  return (
    <>
      <h1>Products</h1><p className="sub">Add and edit what you sell. Stock is added on the Inventory page.</p>
    {showFilter && <FilterModal count={list.length} value={f} onChange={setF} onClose={() => setShowFilter(false)}
  sections={[
    { key: 'cat', title: 'Category', options: [...cats.map(c => [c.name, c.name]), ['__none', 'No category']] },
    { key: 'type', title: 'Type of product', options: TYPES },
  ]} />}

      {tab === 'home' && costs ? <>
  <button className="btn ghost sm" style={{ marginBottom: 10 }} onClick={() => setTab('list')}>← Back to products</button>
  <HomemadeProduct D={D} run={run} onDone={() => setTab('list')} />
</> : <>
  <div className="bar">
    <input placeholder="Search products" value={q} onChange={e => setQ(e.target.value)} style={{ flex: 1, minWidth: 160 }} />
        <button className="btn ghost" onClick={() => setShowFilter(true)}>Filter products{nFilters ? ` (${nFilters})` : ''}</button>
    {(D.archived || []).length > 0 && (
      <button className="btn ghost" onClick={() => setShowArch(s => !s)}>Deleted ({D.archived.length})</button>
    )}
    <button className="btn ghost" onClick={() => setShowCats(s => !s)}>{showCats ? 'Hide categories' : 'Categories'}</button>

    <div style={{ position: 'relative' }}>
      <button className="btn" onClick={() => setMenu(m => !m)}>Add product ▾</button>
      {menu && (
        <div className="card" style={{ position: 'absolute', right: 0, top: '100%', marginTop: 6, zIndex: 20, minWidth: 270, padding: 6 }}>
          {[
            ['regular', 'Regular product', 'Bought and sold as is, like a canned drink.', () => form(null, 'regular')],
            ...(costs ? [
              ['repacked', 'Repacked goods', 'Bulk goods divided into smaller packs.', () => form(null, 'repacked')],
              ['homemade', 'Homemade product', 'Made from your own ingredients.', () => setTab('home')],
            ] : []),
          ].map(([k, t, d, go]) => (
            <button key={k} className="btn ghost" style={{ display: 'block', width: '100%', textAlign: 'left', marginBottom: 2 }}
              onClick={() => { setMenu(false); go() }}>
              <b>{t}</b><div style={{ fontWeight: 400, fontSize: 13, color: 'var(--mute)' }}>{d}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  </div>
        {showCats && <Categories D={D} run={run} setModal={setModal} />}
        {showArch && (
          <div className="card" style={{ marginBottom: 14 }}>
            <h3>Deleted products</h3>
            {D.archived.map(p => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderTop: '1px solid var(--line)' }}>
                <span>{p.name}</span>
                <button className="btn ghost sm" onClick={() => restore(p)}>Restore</button>
              </div>
            ))}
          </div>
        )}
        <div className="tw products-table">{list.length ? <table>
          <thead>
            <tr>
              <th>Name</th><th>Category</th><th>Code</th><th>Size</th>
              {costs && <th>Capital</th>}
              <th>Selling price</th>
              {costs && <th>Profit</th>}
              <th>Stock</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {list.map(p => <tr key={p.id}>
              <td className="main"><div>{p.name}{p.is_repacked && <> <span className="pill">Repacked</span></>}{p.is_homemade && <> <span className="pill">Homemade</span></>}
                {soldText(p) && <div style={{ fontWeight: 400, fontSize: 13, color: 'var(--mute)' }}>{soldText(p)}</div>}
                {p.description && <div style={{ fontWeight: 400, fontSize: 13, color: 'var(--mute)' }}>{p.description}</div>}
              </div></td>
              <td data-label="Category">{p.cat || '—'}</td>
              <td data-label="Code">{p.code || '—'}</td>
              <td data-label="Size">{p.size_value ? `${p.size_value} ${p.size_unit === 'l' ? 'L' : p.size_unit}` : '—'}</td>
              {costs && <td data-label="Capital">{peso(p.cost_price ?? 0)}</td>}
              <td data-label="Selling price">{peso(p.price)}</td>
              {costs && <td data-label="Profit / item">{peso(p.price - (p.cost_price ?? 0))}</td>}
              <td data-label="Stock">{p.qty}</td>
              <td data-label="Status"><StatusPill p={p} /></td>
              <td className="act"><div className="product-actions"><button className="btn ghost sm" onClick={() => form(p)}>Edit</button>
                <button className="btn ghost sm" onClick={() => remove(p)}>Delete</button></div></td></tr>)}
          </tbody></table> : <Empty>No products found. Try another search or add a product.</Empty>}</div>
      </>}
    </>
  )
}
