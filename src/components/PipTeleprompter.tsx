import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { computeNextScrollTop } from '../pip.ts'

interface PipTeleprompterProps {
  pipWindow: Window
  script: string
  isPlaying: boolean
  speed: number
  isMirrored: boolean
  onTogglePlay: () => void
  onSpeedChange: (speed: number) => void
  onToggleMirror: () => void
  onReachEnd: () => void
}

export function PipTeleprompter({
  pipWindow,
  script,
  isPlaying,
  speed,
  isMirrored,
  onTogglePlay,
  onSpeedChange,
  onToggleMirror,
  onReachEnd,
}: PipTeleprompterProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const exactScrollTopRef = useRef(0)
  const speedRef = useRef(speed)
  const onReachEndRef = useRef(onReachEnd)

  speedRef.current = speed
  onReachEndRef.current = onReachEnd

  useEffect(() => {
    if (!isPlaying) return

    let rafId = 0
    let lastTime = pipWindow.performance.now()

    const step = (now: number) => {
      const el = scrollRef.current
      if (!el) return

      const deltaMs = now - lastTime
      lastTime = now

      const maxScrollTop = Math.max(0, el.scrollHeight - el.clientHeight)
      const nextTop = computeNextScrollTop(
        exactScrollTopRef.current,
        speedRef.current,
        deltaMs,
        maxScrollTop,
      )

      exactScrollTopRef.current = nextTop
      el.scrollTop = nextTop

      if (maxScrollTop > 0 && nextTop >= maxScrollTop) {
        onReachEndRef.current()
        return
      }

      rafId = pipWindow.requestAnimationFrame(step)
    }

    rafId = pipWindow.requestAnimationFrame(step)

    return () => {
      pipWindow.cancelAnimationFrame(rafId)
    }
  }, [isPlaying, pipWindow])

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    if (Math.abs(el.scrollTop - exactScrollTopRef.current) > 2) {
      exactScrollTopRef.current = el.scrollTop
    }
  }

  return createPortal(
    <div className="flex h-screen w-screen flex-col bg-neutral-950 text-neutral-100">
      <div className="flex flex-wrap items-center gap-3 border-b border-neutral-800 bg-neutral-900 px-3 py-2 text-xs">
        <button
          type="button"
          onClick={onTogglePlay}
          className="rounded bg-blue-600 px-3 py-1 font-medium text-white hover:bg-blue-500"
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>

        <label className="flex items-center gap-2">
          <span className="text-neutral-300">Speed</span>
          <input
            type="range"
            min={10}
            max={200}
            step={5}
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="w-24 accent-blue-500"
          />
          <span className="w-14 tabular-nums text-neutral-300">{speed} px/s</span>
        </label>

        <button
          type="button"
          onClick={onToggleMirror}
          aria-pressed={isMirrored}
          className={`rounded px-3 py-1 font-medium ${
            isMirrored
              ? 'bg-emerald-600 text-white hover:bg-emerald-500'
              : 'bg-neutral-700 text-neutral-200 hover:bg-neutral-600'
          }`}
        >
          Mirror: {isMirrored ? 'On' : 'Off'}
        </button>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-6 py-8"
      >
        <div
          className={`whitespace-pre-wrap text-2xl leading-relaxed font-medium ${
            isMirrored ? '-scale-x-100' : ''
          }`}
        >
          {script}
        </div>
      </div>
    </div>,
    pipWindow.document.body,
  )
}
