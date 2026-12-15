export interface DocumentPictureInPictureOptions {
  width?: number
  height?: number
  disallowReturnToOpener?: boolean
  preferInitialWindowPlacement?: boolean
}

export interface DocumentPictureInPicture extends EventTarget {
  readonly window: Window | null
  requestWindow(options?: DocumentPictureInPictureOptions): Promise<Window>
}

declare global {
  interface Window {
    documentPictureInPicture?: DocumentPictureInPicture
  }
}

export function computeNextScrollTop(
  currentExactTop: number,
  speedPxPerSec: number,
  deltaMs: number,
  maxScrollTop: number,
): number {
  if (maxScrollTop <= 0) return 0
  const clampedDeltaMs = Math.max(0, Math.min(deltaMs, 1000))
  const next = currentExactTop + (speedPxPerSec * clampedDeltaMs) / 1000
  return Math.max(0, Math.min(next, maxScrollTop))
}

export function copyStylesToWindow(sourceDoc: Document, targetDoc: Document): void {
  for (const styleSheet of Array.from(sourceDoc.styleSheets)) {
    try {
      const cssRules = Array.from(styleSheet.cssRules)
        .map((rule) => rule.cssText)
        .join('\n')
      const style = targetDoc.createElement('style')
      style.textContent = cssRules
      targetDoc.head.appendChild(style)
    } catch {
      if (styleSheet.href) {
        const link = targetDoc.createElement('link')
        link.rel = 'stylesheet'
        link.href = styleSheet.href
        targetDoc.head.appendChild(link)
      }
    }
  }
}
