import { useEffect, useState } from 'react'

type Status = { sent: number; failed: number; done: number } | null
// The draft stays on this device until it is sent, so leaving the screen does not lose it.
const DRAFT = 'golden-egg-broadcast-draft'
const readDraft = () => { try { return localStorage.getItem(DRAFT) ?? '' } catch { return '' } }
const saveDraft = (value: string) => { try { if (value) localStorage.setItem(DRAFT, value); else localStorage.removeItem(DRAFT) } catch { /* memory only */ } }

export default function Broadcast({ api }: { api: (path: string, body?: unknown) => Promise<unknown> }) {
  const [text, setText] = useState(readDraft), [sure, setSure] = useState(false), [note, setNote] = useState('')
  const [status, setStatus] = useState<Status>(null)
  const [sending, setSending] = useState(false)
  useEffect(() => { saveDraft(text) }, [text])
  const load = () => api('/api/admin/broadcast').then(s => setStatus(s as Status)).catch(() => {})
  useEffect(() => { load() }, [])
  const send = () => {
    if (!sure) return setSure(true)
    setSure(false)
    setSending(true)
    api('/api/admin/broadcast', { text }).finally(() => setSending(false)).then(() => { setText(''); setNote('Navbatga qo‘yildi. 1 daqiqa ichida yuborish boshlanadi.'); load() })
      .catch(e => setNote(e instanceof Error ? e.message : 'Yuborilmadi'))
  }
  return <section className="admin-panel">
    <h2>Hammaga xabar</h2>
    <textarea value={text} maxLength={3500} rows={4} aria-label="Xabar matni" placeholder="Xabar matni" onChange={e => { setText(e.target.value); setSure(false) }} />
    <button type="button" className="primary-btn" disabled={sending || !text.trim()} onClick={send}>{sure ? 'TASDIQLASH: HAMMAGA YUBORILSIN' : 'YUBORISH'}</button>
    {note && <p role="status">{note}</p>}
    {status && <div className="admin-row"><span>{status.done ? 'Oxirgi xabar yuborildi' : 'Yuborilmoqda'}<small> Yetib bormadi: {status.failed}</small></span><b>{status.sent}</b></div>}
    <button type="button" className="chip" onClick={load}>Holatni yangilash</button>
  </section>
}
