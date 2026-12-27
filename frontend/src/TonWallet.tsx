// Connects a TON wallet only. Nothing is paid out or signed: the token is not released yet.
import { useEffect, useState } from 'react'
import { getLang } from './i18n'

const SRC = 'https://unpkg.com/@tonconnect/ui@2.4.4/dist/tonconnect-ui.min.js'
const TXT = {
  uz: { connect: 'TON hamyonni ulash', off: 'Hamyonni uzish', fail: 'Yuklanmadi. Qayta urinib ko‘ring', note: 'Token hali chiqarilmagan, ishlab chiqilmoqda. Hozircha yechib olish va tarqatish yo‘q. Hamyon ulash uchun to‘lov talab qilinmaydi.' },
  ru: { connect: 'Подключить TON кошелёк', off: 'Отключить кошелёк', fail: 'Не загрузилось. Попробуйте ещё раз', note: 'Токен ещё не выпущен, он в разработке. Вывода и раздачи пока нет. Подключение кошелька бесплатное.' },
  en: { connect: 'Connect TON wallet', off: 'Disconnect wallet', fail: 'Could not load. Try again', note: 'The token is not released yet, it is in development. There is no withdrawal or distribution yet. Connecting a wallet is free.' },
}
// One instance for the whole app: the library must not be created twice.
let ui: Promise<any> | undefined
const load = () => ui ??= new Promise<any>((resolve, reject) => {
  const s = document.createElement('script')
  s.src = SRC
  s.onload = () => { try { resolve(new (window as any).TON_CONNECT_UI.TonConnectUI({ manifestUrl: `${location.origin}/tonconnect-manifest.json` })) } catch (e) { reject(e) } }
  s.onerror = () => { s.remove(); reject(new Error('load')) }
  document.head.appendChild(s)
}).catch(e => { ui = undefined; throw e })

export function TonWallet() {
  const lang = getLang() as string, T = TXT[lang === 'uz' || lang === 'ru' ? lang : 'en']
  const [address, setAddress] = useState(''), [failed, setFailed] = useState(false)
  useEffect(() => {
    let stop: (() => void) | undefined, closed = false
    const show = (w: any) => setAddress(w ? (window as any).TON_CONNECT_UI.toUserFriendlyAddress(w.account.address) : '')
    load().then(c => { if (closed) return; show(c.wallet); stop = c.onStatusChange(show) }).catch(() => {})
    return () => { closed = true; stop?.() }
  }, [])
  const press = () => {
    setFailed(false)
    load().then(c => address ? c.disconnect() : c.openModal()).catch(() => setFailed(true))
  }
  return <div className="dk-wallet">
    {address && <b>{address.slice(0, 6)}…{address.slice(-6)}</b>}
    <button type="button" className="dk-close" onClick={press}>{address ? T.off : T.connect}</button>
    {failed && <p role="status">{T.fail}</p>}
    <p>{T.note}</p>
  </div>
}
