import { readonly, ref } from 'vue'
import { runtime } from '.'
import { type DisplayContext, type ViewportPolicy, viewportPolicy } from './viewport.config'

export type { DisplayContext, KeyboardLayout, ViewportPolicy, ZoomMode } from './viewport.config'

// Applies viewportPolicy in one place: the viewport meta, the attributes that
// src/theme/viewport.css reads, and the iOS gesture guard. Native shells also
// get the native WebView setting from capacitor.config.ts.

const context = ref<DisplayContext>('browser')
let browserTab: MediaQueryList | undefined
let gestureGuard = false

function detectContext(): DisplayContext {
  if (runtime.isNative) return 'native'
  const homeScreenApp = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return browserTab?.matches && !homeScreenApp ? 'browser' : 'standalone'
}

export function viewportContent(current: DisplayContext, policy: ViewportPolicy): string {
  const parts = [
    'width=device-width',
    'initial-scale=1',
    // A browser tab keeps the page inside the safe area; full-screen contexts draw edge to edge.
    `viewport-fit=${current === 'browser' ? 'auto' : 'cover'}`,
  ]
  if (policy.zoom === 'none') parts.push('maximum-scale=1', 'user-scalable=no')
  if (current !== 'native') parts.push(`interactive-widget=${policy.keyboard}`)
  return parts.join(', ')
}

function preventGesture(event: Event): void {
  event.preventDefault()
}

function setGestureGuard(enabled: boolean): void {
  if (enabled === gestureGuard) return
  gestureGuard = enabled
  // Safari ignores user-scalable=no; its proprietary gesture events still cancel a pinch.
  for (const type of ['gesturestart', 'gesturechange']) {
    if (enabled) document.addEventListener(type, preventGesture, { passive: false })
    else document.removeEventListener(type, preventGesture)
  }
}

function applyViewport(): void {
  context.value = detectContext()
  const policy = viewportPolicy[context.value]

  let meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'viewport'
    document.head.append(meta)
  }
  meta.content = viewportContent(context.value, policy)

  const root = document.documentElement
  root.dataset.display = context.value
  root.dataset.zoom = policy.zoom
  root.toggleAttribute('data-input-zoom-guard', policy.guardInputFocusZoom)

  // The native WebView already refuses zoom (capacitor.config.ts).
  setGestureGuard(policy.zoom === 'none' && !runtime.isNative)
}

/** Call once before mounting the app. */
export function initializeViewport(): void {
  if (!runtime.isNative && !browserTab) {
    browserTab = window.matchMedia('(display-mode: browser)')
    // Chromium can move a running page between a tab and an app window.
    browserTab.addEventListener('change', applyViewport)
  }
  applyViewport()
}

/**
 * Whether the page itself shrinks above an open soft keyboard. True in the native shells, and in
 * Android browsers when the policy asks for resizes-content (they honor interactive-widget, or
 * resize by default). iOS browsers always overlay the keyboard on the page.
 */
export function keyboardResizesLayout(): boolean {
  if (runtime.isNative) return true
  return viewportPolicy[context.value].keyboard === 'resizes-content' && /Android/i.test(navigator.userAgent)
}

export function useViewport() {
  return { context: readonly(context) }
}
