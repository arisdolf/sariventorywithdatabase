import { useEffect } from 'react'
import { Check } from 'lucide-react'

const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d) }

const PRESETS = () => [
    ['Today', ago(0), ago(0)],
    ['Yesterday', ago(1), ago(1)],
    ['Last 7 days', ago(6), ago(0)],
    ['Last 30 days', ago(29), ago(0)],
    ['This month', iso(new Date(new Date().getFullYear(), new Date().getMonth(), 1)), ago(0)],
]

export default function FilterModal({ sections, value, onChange, count, onClose, label, title = 'Filter products', dateValue, onDateChange }) {
    useEffect(() => {
        const k = e => e.key === 'Escape' && onClose()
        window.addEventListener('keydown', k)
        return () => window.removeEventListener('keydown', k)
    }, [onClose])

    const toggle = (k, v) => {
        const cur = value[k] || []
        onChange({ ...value, [k]: cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v] })
    }

    const hasDate = !!(dateValue && (dateValue.from || dateValue.to))
    const total = Object.values(value).reduce((n, a) => n + a.length, 0) + (hasDate ? 1 : 0)
    const clear = () => {
        onChange(Object.fromEntries(sections.map(s => [s.key, []])))
        onDateChange && onDateChange({ from: '', to: '' })
    }

    return (
        <div className="ov" onClick={onClose}>
            <dialog open className="fm" role="dialog" aria-label={title} onClick={e => e.stopPropagation()}>
                <div className="fm-head">
                    <h3>{title}</h3>
                    <div className="fm-head-btns">
                        {total > 0 && <button type="button" className="link" onClick={clear}>Clear all</button>}
                        <button type="button" className="sheet-close" onClick={onClose} aria-label="Close">✕</button>
                    </div>
                </div>

                <div className="fm-body">
                    {onDateChange && (
                        <section className="fm-sec">
                            <h4>Date</h4>
                            <div className="fm-chips">
                                {PRESETS().map(([name, f, t]) => {
                                    const on = dateValue.from === f && dateValue.to === t
                                    return (
                                        <label key={name} className={'fm-chip' + (on ? ' on' : '')}>
                                            <input type="checkbox" checked={on}
                                                onChange={() => onDateChange(on ? { from: '', to: '' } : { from: f, to: t })} />
                                            <span className="fm-box" aria-hidden="true">{on && <Check size={14} strokeWidth={2.5} />}</span>
                                            {name}
                                        </label>
                                    )
                                })}
                            </div>
                            <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                                <span style={{ color: 'var(--mute)' }}>From</span>
                                <input type="date" value={dateValue.from} max={dateValue.to || undefined}
                                    onChange={e => onDateChange({ ...dateValue, from: e.target.value })} />
                                <span style={{ color: 'var(--mute)' }}>to</span>
                                <input type="date" value={dateValue.to} min={dateValue.from || undefined}
                                    onChange={e => onDateChange({ ...dateValue, to: e.target.value })} />
                            </div>
                        </section>
                    )}

                    {sections.map(s => (
                        <section key={s.key} className="fm-sec">
                            <h4>{s.title}</h4>
                            <div className="fm-chips">
                                {s.options.map(([v, label]) => {
                                    const on = (value[s.key] || []).includes(v)
                                    return (
                                        <label key={v} className={'fm-chip' + (on ? ' on' : '')}>
                                            <input type="checkbox" checked={on} onChange={() => toggle(s.key, v)} />
                                            <span className="fm-box" aria-hidden="true">{on && <Check size={14} strokeWidth={2.5} />}</span>
                                            {label}
                                        </label>
                                    )
                                })}
                            </div>
                        </section>
                    ))}
                </div>

                <div className="fm-foot">
                    <button type="button" className="btn" onClick={onClose}>
                        {label || `Show ${count} result${count === 1 ? '' : 's'}`}
                    </button>
                </div>
            </dialog>
        </div>
    )
}
