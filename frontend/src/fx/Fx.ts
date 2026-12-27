import { createElement as h } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Bird, Bomb, Box, Check, ChevronDown, Circle, CircleDot, Crown, Diamond, Egg, Flame, Gem, LockOpen, Medal, Minus, Moon, Orbit, RefreshCw, Shield, Sparkle, Square, Star, Target, Trophy, Triangle, X, Zap } from 'lucide-react'
type G = [LucideIcon, string, string, string?] // icon, light, deep, motion
const G1 = '#ffe8a3', G2 = '#f59e0b'
// Bo'sh kalit yo'q: bo'sh qator regexda har belgi orasiga mos keladi. Takror kalit ham yo'q.
const make = (keys: string, g: G) => keys.split(' ').filter(Boolean).map(k => [k, g] as const)
const MAP = new Map<string, G>([
  ...make('✦ ✧', [Sparkle, '#fff6c2', '#c084fc', 'twinkle']), ...make('★', [Star, G1, G2, 'twinkle']), ...make('☆', [Star, '#94a3b8', '#475569']),
  ...make('◇', [Egg, G1, G2, 'float']), ...make('◢', [Egg, '#fef9c3', '#eab308', 'float']), ...make('⌁', [Zap, '#fef08a', '#f97316', 'pulse']),
  ...make('⬢', [Flame, '#fde047', '#ef4444', 'pulse']), ...make('⊛', [Flame, '#fde68a', '#ea580c', 'pulse']), ...make('⬡', [Orbit, '#a5f3fc', '#7c3aed', 'float']),
  ...make('⬥', [Gem, '#cffafe', '#0ea5e9', 'pulse']), ...make('◆', [LockOpen, '#bbf7d0', '#16a34a']), ...make('◒', [Trophy, G1, G2]),
  ...make('□', [Medal, '#f8fafc', '#94a3b8']), ...make('■', [Medal, '#fed7aa', '#b45309']), ...make('⬣', [Crown, G1, G2, 'float']),
  ...make('◉', [Target, '#e0f2fe', '#0284c7']), ...make('⊕', [RefreshCw, '#a7f3d0', '#0d9488']), ...make('✓', [Check, '#bbf7d0', '#16a34a']),
  ...make('⊗', [X, '#fecaca', '#dc2626']), ...make('◤', [Box, '#cbd5e1', '#64748b']), ...make('◐', [Bomb, '#cbd5e1', '#334155', 'pulse']),
  ...make('◣', [Shield, '#fed7aa', '#ea580c']), ...make('◥', [Shield, '#e0f2fe', '#0284c7']), ...make('⌬', [Bird, '#fde047', '#ef4444', 'pulse']),
  ...make('▲', [Triangle, '#fde68a', '#d97706']), ...make('▼', [ChevronDown, '#fecaca', '#b91c1c']), ...make('●', [Circle, '#fef3c7', '#d97706']),
  ...make('○', [CircleDot, '#fef3c7', '#d97706']), ...make('▣', [Square, '#e2e8f0', '#475569']),
  ...make('◑', [Moon, '#fef3c7', '#d97706']), ...make('◓', [Moon, '#e0e7ff', '#4f46e5']), ...make('◍', [Circle, '#bbf7d0', '#15803d']),
  ...make('◎', [CircleDot, '#bae6fd', '#0369a1']), ...make('◭', [Triangle, '#f5d0fe', '#a21caf']), ...make('◮', [ChevronDown, '#f5d0fe', '#a21caf']),
  ...make('▰', [Minus, '#fde68a', '#d97706']), ...make('▱', [Minus, '#e2e8f0', '#64748b']), ...make('◈', [Diamond, '#cffafe', '#0891b2']),
])
const bare = (s: string) => s.replace(/\uFE0F/g, '')
const LOOK = new Map([...MAP].map(([k, v]) => [bare(k), v]))
const RE = new RegExp(`(${[...LOOK.keys()].sort((a, b) => b.length - a.length).join('|')})\\uFE0F?`, 'g')

function Icon({ e }: { e: string }) {
  const [C, light, , motion] = LOOK.get(e)!
  // Modern line icon in the item's own colour. Motion classes stay optional.
  return h(C, { className: `fx ${motion ? 'fx-' + motion : ''}`, color: light, strokeWidth: 1.8, 'aria-hidden': true })
}
/** Matndagi emojilarni SVG ikonkaga aylantiradi. */
export function paint(node: any): any {
  if (Array.isArray(node)) return node.map(paint)
  if (typeof node !== 'string') return node
  const parts = node.split(RE)
  if (parts.length === 1) return node
  return h('fx-t', null, ...parts.map((p, i) => (i % 2 && LOOK.has(p) ? h(Icon, { e: p }) : p)))
}
