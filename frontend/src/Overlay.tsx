// Shared full-screen helpers. Kept out of Wow.tsx so screens that only need these
// do not pull the whole World/Missions bundle into the main download.
import { type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const vars = (v: Record<string, string | number>) => v as CSSProperties

// Cards clip and transform their children, so full-screen layers live in the app shell.
export const overlay = (node: ReactNode) => createPortal(node, document.querySelector('.app-shell') ?? document.body)

export const Confetti = () => <div className="wow-confetti" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={vars({ left: `${(i * 41) % 100}%`, '--d': `${(i % 6) * 0.08}s`, '--h': (i * 47) % 360 })}/>)}</div>
