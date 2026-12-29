import { t } from './i18n'
import { CHAIN, friendRate } from './economy'

const num = (n: number) => n.toLocaleString('en-US')

export function Invite({ verified, joined, link, busy, onShare, onCopy }: { verified: number; joined: number; link: string | null; busy: boolean; onShare: () => void; onCopy: () => void }) {
  const rows: [string, string][] = [
    [t('0–50 do‘st'), `${num(friendRate(0))} ${t('tanga')}`],
    [t('51–100 do‘st'), `${num(friendRate(51))} ${t('tanga')}`],
    [t('101–200 do‘st'), `${num(friendRate(101))} ${t('tanga')}`],
    [t('200 dan ko‘p'), `${num(friendRate(201))} ${t('tanga')}`],
  ]
  return <section className="ge-feature-card invite-card">
    {link
      ? <div className="invite-actions"><button type="button" className="primary-btn" disabled={busy} onClick={onShare}>{t('DO‘STLARGA ULASHISH')}</button><button type="button" className="chip" disabled={busy} onClick={onCopy}>{t('HAVOLANI NUSXALASH')}</button></div>
      : <div className="notice">{t('Referal havolasi hali sozlanmagan.')}</div>}
    <p className="muted"><b>{verified}</b> {t('Tasdiqlangan • jami qo‘shilgan: {0}', joined)}</p>
    <h3>{t('Har bir faol do‘st uchun')}</h3>
    <p className="muted">{t('Faol do‘st: {0} tap va {1} kun o‘yin.', num(CHAIN.active), CHAIN.days)}</p>
    {rows.map(([label, prize]) => <div className="dk-war" key={label}><span>{label}</span><b>{prize}</b></div>)}
    <p>{t('Do‘stingiz topgan tanganing 5% i sizga qo‘shiladi.')}<br /><span className="small-note">{t('Do‘stingizning balansidan hech narsa ayirilmaydi.')}</span></p>
    <p className="small-note">{t('Daraja oshsa, barcha do‘stlaringiz yangi stavka bo‘yicha to‘lanadi.')}</p>
  </section>
}
