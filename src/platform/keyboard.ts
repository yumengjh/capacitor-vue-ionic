import type { IonicConfig } from '@ionic/core'
import { readonly, ref } from 'vue'
import { runtime } from '.'
import { keyboardResizesLayout } from './viewport'

// One soft-keyboard state for the whole app, written to <html> for CSS:
//   data-keyboard="resized"  the page shrank to the space above the keyboard (native shells,
//                            Android browsers with interactive-widget=resizes-content);
//   data-keyboard="overlay"  the keyboard covers the page bottom (iOS browsers);
//   no attribute             closed.
// --app-keyboard-height holds the covered height (0 when resized).
//
// Native shells trust @capacitor/keyboard, which Ionic relays as ionKeyboardDidShow/Hide.
// Browsers have no keyboard events. Ionic guesses from visualViewport, but its "closed" test
// needs visualViewport.height to equal innerHeight exactly, which fractional iOS heights miss,
// leaving the keyboard "open" for good. Here the keyboard counts as open only while an editable
// field has focus and the viewport has clearly shrunk, so losing focus always closes it.

export type KeyboardState = 'closed' | 'resized' | 'overlay'

const state = ref<KeyboardState>('closed')
const height = ref(0)
let started = false

// Smaller than any soft keyboard, larger than browser toolbars collapsing or expanding.
const keyboardThreshold = 120
const editableSelector = [
  'input:not([type="button"], [type="checkbox"], [type="color"], [type="file"], [type="hidden"],'
    + ' [type="image"], [type="radio"], [type="range"], [type="reset"], [type="submit"])',
  'textarea',
  '[contenteditable]:not([contenteditable="false"])',
].join(', ')

function apply(next: KeyboardState, covered: number): void {
  const nextHeight = next === 'overlay' ? Math.max(0, Math.round(covered)) : 0
  if (next === state.value && nextHeight === height.value) return
  state.value = next
  height.value = nextHeight

  const root = document.documentElement
  if (next === 'closed') {
    delete root.dataset.keyboard
    root.style.removeProperty('--app-keyboard-height')
  } else {
    root.dataset.keyboard = next
    root.style.setProperty('--app-keyboard-height', `${nextHeight}px`)
  }
}

function focusedEditable(): boolean {
  let element = document.activeElement
  while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement
  if (!(element instanceof HTMLElement) || !element.matches(editableSelector)) return false
  return !element.hasAttribute('readonly') && element.getAttribute('inputmode') !== 'none'
}

function watchBrowser(): void {
  // Which kind of keyboard this browser has is a platform fact; measuring only tells whether it
  // is open. Inferring the kind from heights would misread a browser that shrinks both.
  const openState: KeyboardState = keyboardResizesLayout() ? 'resized' : 'overlay'
  const viewport = window.visualViewport
  let width = window.innerWidth
  let fullHeight = window.innerHeight
  let pending: ReturnType<typeof setTimeout> | undefined

  const update = () => {
    pending = undefined
    if (window.innerWidth !== width) {
      // Rotation or a split-screen change: measure the page again.
      width = window.innerWidth
      fullHeight = window.innerHeight
    }
    if (!focusedEditable()) {
      // No keyboard without a focused field; track toolbar changes meanwhile.
      fullHeight = window.innerHeight
      apply('closed', 0)
      return
    }

    const shrunk = fullHeight - window.innerHeight
    const visibleHeight = viewport ? viewport.height * viewport.scale : window.innerHeight
    const covered = window.innerHeight - visibleHeight
    if (shrunk <= keyboardThreshold && covered <= keyboardThreshold) {
      apply('closed', 0)
      return
    }
    // Safari may pan the page up; only the part below the visible area stays hidden.
    apply(openState, window.innerHeight - (viewport?.offsetTop ?? 0) - visibleHeight)
  }
  // Focus moving between two fields fires focusout before focusin; settle before measuring.
  const schedule = () => {
    clearTimeout(pending)
    pending = setTimeout(update, 60)
  }

  document.addEventListener('focusin', schedule)
  document.addEventListener('focusout', schedule)
  window.addEventListener('resize', schedule)
  viewport?.addEventListener('resize', schedule)
  viewport?.addEventListener('scroll', schedule)
}

/** Call once, after initializeViewport() and before mounting the app. */
export function initializeKeyboard(): void {
  if (started) return
  started = true
  if (runtime.isNative) {
    // The native shells shrink the WebView above the keyboard (Capacitor on Android,
    // @capacitor/keyboard on iOS), so nothing is covered.
    window.addEventListener('ionKeyboardDidShow', () => apply('resized', 0))
    window.addEventListener('ionKeyboardDidHide', () => apply('closed', 0))
  } else {
    watchBrowser()
  }
}

/**
 * Ionic settings for its input helpers. On iOS and Android phone browsers Ionic assumes the
 * keyboard covers the page: it pads the content by a guessed keyboard height and scrolls the
 * field into view. Where the page already shrinks above the keyboard, that compensation is
 * applied twice and leaves the page shifted, so turn it off there.
 */
export function ionicKeyboardConfig(): Pick<IonicConfig, 'scrollAssist' | 'scrollPadding'> {
  if (runtime.isNative || !keyboardResizesLayout()) return {}
  return { scrollAssist: false, scrollPadding: false }
}

export function useSoftKeyboard() {
  return { state: readonly(state), height: readonly(height) }
}
