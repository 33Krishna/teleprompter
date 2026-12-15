import { useCallback, useEffect, useState } from 'react'
import { PipTeleprompter } from './components/PipTeleprompter.tsx'
import { copyStylesToWindow } from './pip.ts'

export default function App() {
  const [script, setScript] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(60)
  const [isMirrored, setIsMirrored] = useState(false)
  const [pipWindow, setPipWindow] = useState<Window | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!pipWindow) return

    const handlePageHide = () => {
      setPipWindow(null)
      setIsPlaying(false)
    }

    pipWindow.addEventListener('pagehide', handlePageHide)
    return () => {
      pipWindow.removeEventListener('pagehide', handlePageHide)
    }
  }, [pipWindow])

  const handleFloat = async () => {
    setError(null)

    if (pipWindow) {
      pipWindow.close()
      setPipWindow(null)
      setIsPlaying(false)
      return
    }

    if (!window.documentPictureInPicture) {
      setError(
        'Document Picture-in-Picture is not supported in this browser. Use desktop Chrome or Edge (v116+).',
      )
      return
    }

    try {
      const win = await window.documentPictureInPicture.requestWindow({
        width: 480,
        height: 320,
      })
      copyStylesToWindow(document, win.document)
      setPipWindow(win)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev)
  }, [])

  const handleToggleMirror = useCallback(() => {
    setIsMirrored((prev) => !prev)
  }, [])

  const handleReachEnd = useCallback(() => {
    setIsPlaying(false)
  }, [])

  return (
    <main className="min-h-screen bg-neutral-950 px-6 py-8 text-neutral-100">
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-2xl font-semibold">Teleprompter (Spike A)</h1>

        {error && (
          <div
            role="alert"
            className="rounded border border-red-700 bg-red-950/70 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        <textarea
          value={script}
          onChange={(e) => setScript(e.target.value)}
          placeholder="Paste your script here..."
          rows={12}
          className="w-full rounded border border-neutral-800 bg-neutral-900 p-4 text-base text-neutral-100 placeholder:text-neutral-500 focus:border-blue-500 focus:outline-none"
        />

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleFloat}
            disabled={!pipWindow && !script.trim()}
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pipWindow ? 'Close Float' : 'Float'}
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            className="rounded bg-neutral-800 px-4 py-2 text-sm font-medium text-neutral-100 hover:bg-neutral-700"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <label className="flex items-center gap-2 text-sm">
            <span className="text-neutral-300">Speed</span>
            <input
              type="range"
              min={10}
              max={200}
              step={5}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-32 accent-blue-500"
            />
            <span className="w-16 tabular-nums text-neutral-300">{speed} px/s</span>
          </label>

          <button
            type="button"
            onClick={handleToggleMirror}
            aria-pressed={isMirrored}
            className={`rounded px-4 py-2 text-sm font-medium ${
              isMirrored
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700'
            }`}
          >
            Mirror: {isMirrored ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {pipWindow && (
        <PipTeleprompter
          pipWindow={pipWindow}
          script={script}
          isPlaying={isPlaying}
          speed={speed}
          isMirrored={isMirrored}
          onTogglePlay={handleTogglePlay}
          onSpeedChange={setSpeed}
          onToggleMirror={handleToggleMirror}
          onReachEnd={handleReachEnd}
        />
      )}
    </main>
  )
}
