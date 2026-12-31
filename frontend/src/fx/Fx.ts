import { createElement as h } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Bird, Bomb, Box, Check, ChevronDown, Circle, CircleDot, Crown, Diamond, Egg, Flame, Gem, LockOpen, Medal, Minus, Moon, Orbit, RefreshCw, Shield, Sparkle, Square, Star, Target, Trophy, Triangle, X, Zap } from 'lucide-react'
type G = [LucideIcon, string, string, string?] // icon, light, deep, motion
const G1 = '#FFCDD4', G2 = '#FF4B5C'
// Bo'sh kalit yo'q: bo'sh qator regexda har belgi orasiga mos keladi. Takror kalit ham yo'q.
const make = (keys: string, g: G) => keys.split(' ').filter(Boolean).map(k => [k, g] as const)
const MAP = new Map<string, G>([
  ...make('✦ ✧', [Sparkle, '#FFCDD4', '#C8DCFF', 'twinkle']), ...make('★', [Star, G1, G2, 'twinkle']), ...make('☆', [Star, '#6EA0FF', '#2F6BFF']),
  ...make('◇', [Egg, G1, G2, 'float']), ...make('◢', [Egg, '#FFCDD4', '#FF4B5C', 'float']), ...make('⌁', [Zap, '#FFCDD4', '#FF4B5C', 'pulse']),
  ...make('⬢', [Flame, '#FF4B5C', '#FF4B5C', 'pulse']), ...make('⊛', [Flame, '#FFCDD4', '#FF4B5C', 'pulse']), ...make('⬡', [Orbit, '#B9F5D9', '#6EA0FF', 'float']),
  ...make('⬥', [Gem, '#B9F5D9', '#3DDC97', 'pulse']), ...make('◆', [LockOpen, '#B9F5D9', '#0E3B2A']), ...make('◒', [Trophy, G1, G2]),
  ...make('□', [Medal, '#C8DCFF', '#6EA0FF']), ...make('■', [Medal, '#FFCDD4', '#E0283A']), ...make('⬣', [Crown, G1, G2, 'float']),
  ...make('◉', [Target, '#C8DCFF', '#2F6BFF']), ...make('⊕', [RefreshCw, '#B9F5D9', '#0E3B2A']), ...make('✓', [Check, '#B9F5D9', '#0E3B2A']),
  ...make('⊗', [X, '#FFCDD4', '#FF4B5C']), ...make('◤', [Box, '#C8DCFF', '#6EA0FF']), ...make('◐', [Bomb, '#C8DCFF', '#2F6BFF', 'pulse']),
  ...make('◣', [Shield, '#FFCDD4', '#FF4B5C']), ...make('◥', [Shield, '#C8DCFF', '#2F6BFF']), ...make('⌬', [Bird, '#FF4B5C', '#FF4B5C', 'pulse']),
  ...make('▲', [Triangle, '#FFCDD4', '#E0283A']), ...make('▼', [ChevronDown, '#FFCDD4', '#E0283A']), ...make('●', [Circle, '#FFCDD4', '#E0283A']),
  ...make('○', [CircleDot, '#FFCDD4', '#E0283A']), ...make('▣', [Square, '#C8DCFF', '#2F6BFF']),
  ...make('◑', [Moon, '#FFCDD4', '#E0283A']), ...make('◓', [Moon, '#C8DCFF', '#6EA0FF']), ...make('◍', [Circle, '#B9F5D9', '#0E3B2A']),
  ...make('◎', [CircleDot, '#C8DCFF', '#2F6BFF']), ...make('◭', [Triangle, '#C8DCFF', '#2F6BFF']), ...make('◮', [ChevronDown, '#C8DCFF', '#2F6BFF']),
  ...make('▰', [Minus, '#FFCDD4', '#E0283A']), ...make('▱', [Minus, '#C8DCFF', '#6EA0FF']), ...make('◈', [Diamond, '#B9F5D9', '#0E3B2A']),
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
// Most texts have no emoji: one cheap character test skips the big pattern.
let first: RegExp | null = null
export function paint(node: any): any {
  if (Array.isArray(node)) {
    let out: any[] | null = null
    for (let i = 0; i < node.length; i++) {
      const v = paint(node[i])
      if (v !== node[i]) (out ??= node.slice())[i] = v
    }
    return out ?? node
  }
  if (typeof node !== 'string') return node
  first ??= new RegExp(`[${[...new Set([...LOOK.keys()].map(k => k[0]))].map(c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).join('')}]`)
  if (!first.test(node)) return node
  const parts = node.split(RE)
  if (parts.length === 1) return node
  return h('fx-t', null, ...parts.map((p, i) => (i % 2 && LOOK.has(p) ? h(Icon, { e: p }) : p)))
}
