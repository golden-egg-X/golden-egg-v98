import { useState } from 'react'
import { LifeBuoy } from 'lucide-react'

const T = {
  uz: ['Maslahat va yordam', 'Savolingizni yozing…', 'Yuborish', 'Yopish', 'Yuborildi. Javob bot chatiga keladi.', 'Bir daqiqadan keyin qayta urinib ko‘ring.', 'Yuborilmadi. Qayta urinib ko‘ring.'],
  ru: ['Совет и помощь', 'Напишите ваш вопрос…', 'Отправить', 'Закрыть', 'Отправлено. Ответ придёт в чат с ботом.', 'Попробуйте снова через минуту.', 'Не отправлено. Попробуйте ещё раз.'],
  en: ['Advice and help', 'Write your question…', 'Send', 'Close', 'Sent. The reply will arrive in the bot chat.', 'Try again in a minute.', 'Not sent. Please try again.'],
}

export default function Support({ lang, send }: { lang: string; send: (text: string) => Promise<unknown> }) {
  const w = T[lang === 'uz' || lang === 'ru' ? lang : 'en']
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const submit = async () => {
    setBusy(true); setNote('')
    try { await send(text.trim()); setText(''); setNote(w[4]) }
    catch (e) { setNote(String((e as Error).message).includes('wait') ? w[5] : w[6]) }
    finally { setBusy(false) }
  }
  return <div>
    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <button type="button" className="chip" aria-expanded={open} onClick={() => { setOpen(!open); setNote('') }} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><LifeBuoy size={15}/>{w[0]}</button>
    </div>
    {open && <div style={{ display: 'grid', gap: 8, margin: '10px 0' }}>
      <textarea aria-label={w[0]} placeholder={w[1]} value={text} maxLength={1000} rows={4} onChange={e => setText(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', background: '#0E0609', color: '#fff', border: '1px solid #E0283A55', borderRadius: 12, padding: 12, fontSize: 16 }}/>
      <div className="chips">
        <button type="button" className="chip active" disabled={busy || !text.trim()} onClick={submit}>{w[2]}</button>
        <button type="button" className="chip" onClick={() => setOpen(false)}>{w[3]}</button>
      </div>
      {note && <p className="muted" role="status">{note}</p>}
    </div>}
  </div>
}
