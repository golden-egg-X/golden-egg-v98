import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './style.css'
import './theme.css'
import { getLang, loadLang, t } from './i18n'

// A crash in one screen must never leave players with a blank page.
class Guard extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return <div className="app-shell"><div className="page"><h1>GOLDEN EGG</h1><button className="primary-btn" onClick={() => location.reload()}>{t('QAYTA URINISH')}</button></div></div>
  }
}

// Wait for the chosen language (at most 4 s on a bad network), then draw the app.
const start = () => {
  document.getElementById('boot')?.remove()
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode><Guard><App /></Guard></React.StrictMode>
  )
}
Promise.race([loadLang(getLang()), new Promise(done => setTimeout(done, 4000))]).then(start, start)
