// One screen failing must not take the whole app (and its navigation) down.
// The boundary is keyed by tab in App, so switching tabs resets it.
import { Component, type ReactNode } from 'react'
import { t } from './i18n'

export class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: unknown) { console.error('screen error', error) }
  render() {
    if (!this.state.failed) return this.props.children
    return <div className="notice error" role="alert">{t('Bu bo‘limni ko‘rsatib bo‘lmadi.')} <button type="button" className="chip" onClick={() => location.reload()}>{t('Qayta urinish')}</button></div>
  }
}
