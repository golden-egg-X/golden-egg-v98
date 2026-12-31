import { useEffect, useState } from 'react'
import { getLang, t } from './i18n'

type Info = { me: number; coins: number; days: number; log: { n: number; id: number; name: string; at: number }[] }
const fmt = (n: number) => (Number(n) || 0).toLocaleString('en-US')
const when = (at: number) => new Date(at).toLocaleString(getLang() === 'uz' ? 'ru-RU' : getLang(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
const errors = (e: string) => ({
  id: t('Bunday ID topilmadi.'),
  new: t('O‘tkazish 2 kun o‘ynagandan keyin ochiladi.'),
  min: t('Miqdor 1 tangadan kam bo‘lmasin.'),
  repeat: t('Bu o‘tkazma allaqachon yuborilgan. Tarixni tekshiring.'),
  self: t('O‘zingizga o‘tkazib bo‘lmaydi.'),
  funds: t('Tanga yetarli emas.'),
} as Record<string, string>)[e] ?? t('Qayta urinib ko‘ring.')

export default function Transfer({ send }: { send: (body: object) => Promise<any> }) {
  const [info, setInfo] = useState<Info | null>(null)
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [who, setWho] = useState<{ id: string; name: string; key: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  const run = async (body: object, ok: (r: any) => void) => {
    setBusy(true); setNote('')
    try {
      let r = await send(body)
      if (r.error === 'busy') r = await send(body)
      if (r.error === 'repeat') { setInfo(await send({})); setWho(null); setAmount('') }
      if (r.error) setNote(errors(r.error)); else ok(r)
    }
    catch { setNote(errors('busy')) }
    setBusy(false)
  }
  useEffect(() => { void run({}, setInfo) }, [])

  const field = { width: '100%', boxSizing: 'border-box' as const, padding: 12, borderRadius: 12, border: '1px solid #ffffff33', background: '#0E0609', color: '#fff', fontSize: 16 }
  const why = !info ? '' : info.days < 2 ? errors('new') : to && Number(to) === info.me ? errors('self')
    : who && amount && Number(amount) < 1 ? errors('min') : who && Number(amount) > info.coins ? errors('funds') : ''
  const RULES = [
    t('Faqat o‘yin ichidagi tanga o‘tkaziladi. Listing hali yo‘q, pul qiymati yo‘q.'),
    t('Limit yo‘q: butun balansni yuborish mumkin.'),
    t('Reyting va liga o‘zgaradi: yuborsangiz pasayasiz, olsangiz ko‘tarilasiz.'),
    t('Yuborilgan tanga davlat va klan hissangizdan ayriladi.'),
    t('Kamida 2 kun tap qilgan bo‘lishingiz kerak.'),
    t('Yuborilgan tanga qaytarilmaydi. Ismni tekshiring.'),
  ]
  return <details className="fold"><summary>{t('Tanga o‘tkazish')}</summary><section className="ge-feature-card" style={{ display: 'grid', gap: 10 }}>
    {info && <p className="ge-feature-muted">{t('Sizning ID')}: <b style={{ userSelect: 'all' }}>{info.me}</b> · {t('Balans')}: {fmt(info.coins)}</p>}
    <ul className="ge-feature-muted" style={{ margin: 0, paddingLeft: 18, fontSize: 12 }}>{RULES.map(r => <li key={r}>{r}</li>)}</ul>
    <input disabled={busy} style={field} inputMode="numeric" value={to} placeholder={t('Qabul qiluvchi ID')} onChange={e => { setTo(e.target.value.replace(/\D/g, '')); setWho(null); setNote('') }} />
    {!who
      ? <button type="button" className="primary-btn" disabled={busy || !to || !!why} onClick={() => run({ to }, r => setWho({ id: to, name: r.name, key: `${Date.now()}-${Math.random()}` }))}>{t('Tekshirish')}</button>
      : <>
        <b style={{ fontSize: 18 }}>👤 {who.name}</b>
        <input disabled={busy} style={field} inputMode="numeric" value={amount} placeholder={t('Miqdor')} onChange={e => { setAmount(e.target.value.replace(/\D/g, '')); setNote('') }} />
        <button type="button" className="chip" onClick={() => setAmount(String(info?.coins ?? 0))}>MAX</button>
        <button type="button" className="primary-btn" disabled={busy || !amount || !!why} onClick={() => run({ to: who.id, amount: Number(amount), key: who.key }, r => { setInfo(r); setWho(null); setTo(''); setAmount(''); setNote(t('✅ Yuborildi')) })}>
          {t('Yuborish')} {amount && fmt(Number(amount))} → {who.name}
        </button>
      </>}
    {(why || note) && <p role="alert" style={{ margin: 0, color: !why && note.startsWith('✅') ? '#3DDC97' : '#FF4B5C' }}>{why || note}</p>}
    {info && <details className="fold"><summary>{t('Tarix')}<span className="admin-lock">{info.log.length}</span></summary>
      <section>
        {!info.log.length && <p className="ge-feature-muted">{t('Hozircha o‘tkazma yo‘q.')}</p>}
        {info.log.map((x, i) => <div key={`${x.at}-${i}`} className={x.n > 0 ? 'tx-row in' : 'tx-row'}>
          <em aria-hidden="true">{x.n > 0 ? '↓' : '↑'}</em>
          <span><b>{x.name}</b><small>ID {x.id} · {when(x.at)}</small></span>
          <strong>{x.n > 0 ? '+' : ''}{fmt(x.n)}</strong>
        </div>)}
      </section>
    </details>}
  </section></details>
}
