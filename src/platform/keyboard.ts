import { readonly, ref } from 'vue'
import { runtime } from '.'

// Ionic already detects the soft keyboard on every target: from @capacitor/keyboard in the
// native shells, and from visualViewport in browsers. It reports both as ionKeyboardDidShow /
// ionKeyboardDidHide on window. This module turns those events into app-wide state:
//   - data-keyboard="open" on <html>, which src/theme/viewport.css uses to hide the bottom bar;
//   - --app-keyboard-height, the part of the page the keyboard still covers (0 when the
//     viewport resizes around it, which src/platform/viewport.config.ts asks for).

const visible = ref(false)
const height = ref(0)
let started = false

function show(event: Event): void {
  // The native shells shrink the WebView above the keyboard (Capacitor on Android,
  // @capacitor/keyboard on iOS), but the plugin still reports the keyboard's full height.
  const reported = (event as CustomEvent<{ keyboardHeight?: number }>).detail?.keyboardHeight ?? 0
  const covered = runtime.isNative ? 0 : reported
  visible.value = true
  height.value = Math.max(0, Math.round(covered))
  const root = document.documentElement
  root.dataset.keyboard = 'open'
  root.style.setProperty('--app-keyboard-height', `${height.value}px`)
}

function hide(): void {
  visible.value = false
  height.value = 0
  const root = document.documentElement
  delete root.dataset.keyboard
  root.style.removeProperty('--app-keyboard-height')
}

/** Call once before mounting the app. */
export function initializeKeyboard(): void {
  if (started) return
  started = true
  window.addEventListener('ionKeyboardDidShow', show)
  window.addEventListener('ionKeyboardDidHide', hide)
}

export function useSoftKeyboard() {
  return { visible: readonly(visible), height: readonly(height) }
}
