// Single source of truth for page zoom and soft-keyboard layout.
// Pure data: capacitor.config.ts imports it too.

/** Where the page runs. Decided once at startup by src/platform/viewport.ts. */
export type DisplayContext =
  /** A regular browser tab, with the browser's own toolbars. */
  | 'browser'
  /** An installed PWA, or a page added to the iOS Home Screen. */
  | 'standalone'
  /** The Android or iOS Capacitor shell. */
  | 'native'

export type ZoomMode =
  /** Browser default: pinch and double-tap both zoom. */
  | 'full'
  /** Pinch zooms; a double tap stays a tap. */
  | 'pinch'
  /** The page never zooms. Users who need larger text rely on the system font size. */
  | 'none'

/**
 * How a browser lays out the page while the soft keyboard is open (the viewport meta's
 * interactive-widget). Chromium-based browsers apply it; Safari ignores it and overlays the page.
 */
export type KeyboardLayout =
  /** The page shrinks to the space above the keyboard, so bottom bars and scroll areas follow it. */
  | 'resizes-content'
  /**
   * Browser default: only the visual viewport shrinks and the keyboard covers the page bottom.
   * --app-keyboard-height then holds the covered height.
   */
  | 'resizes-visual'

export interface ViewportPolicy {
  zoom: ZoomMode
  /**
   * Ignored in the native shells: Android's WebView ignores interactive-widget, and Capacitor
   * already resizes it around the keyboard; on iOS @capacitor/keyboard resizes it (resize: native).
   */
  keyboard: KeyboardLayout
  /**
   * iOS zooms in when an editable field with text under 16px gains focus, and does not zoom
   * back out. When true, editable fields on touch screens render at 16px or larger.
   */
  guardInputFocusZoom: boolean
}

export const viewportPolicy: Record<DisplayContext, ViewportPolicy> = {
  browser: { zoom: 'pinch', keyboard: 'resizes-content', guardInputFocusZoom: true },
  standalone: { zoom: 'pinch', keyboard: 'resizes-content', guardInputFocusZoom: true },
  native: { zoom: 'none', keyboard: 'resizes-content', guardInputFocusZoom: true },
}
