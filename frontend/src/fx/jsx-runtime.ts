import * as R from 'react/jsx-runtime'
import { paint } from './Fx'
const TEXT_ONLY = new Set(['option', 'title', 'textarea'])
const fix = (type: any, props: any) => {
  if (typeof type !== 'string' || props.children == null) return props
  if (TEXT_ONLY.has(type)) return props
  // Nothing to replace: pass the same props on, without copying them.
  const c = paint(props.children)
  return c === props.children ? props : { ...props, children: c }
}
export const Fragment = R.Fragment
export const jsx = (t: any, p: any, k?: any) => R.jsx(t, fix(t, p), k)
export const jsxs = (t: any, p: any, k?: any) => R.jsxs(t, fix(t, p), k)
export const jsxDEV = (t: any, p: any, k?: any) => (Array.isArray(p.children) ? jsxs : jsx)(t, p, k)
