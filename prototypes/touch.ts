import type { MouseEvent } from 'react'
// Fires as the finger touches: a click waits for the lift and is lost if the finger slides. Keyboard still works.
export const onTouch = (run: () => void) => ({ onPointerDown: run, onClick: (e: MouseEvent) => { if (e.detail === 0) run() } })
