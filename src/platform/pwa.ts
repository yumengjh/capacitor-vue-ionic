import { readonly, ref } from 'vue'
import { runtime } from '.'

const updateHourly = 60 * 60 * 1000
const updateReady = ref(false)
let updateServiceWorker: ((reload?: boolean) => Promise<void>) | undefined
let initialization: Promise<void> | undefined

async function register(): Promise<void> {
  // Native shells load bundled files, where a service worker would only serve stale copies.
  // Development skips it as well so Vite's hot reload is never cached.
  if (runtime.isNative || !import.meta.env.PROD || !('serviceWorker' in navigator)) return

  const { registerSW } = await import('virtual:pwa-register')
  updateServiceWorker = registerSW({
    onNeedRefresh() {
      updateReady.value = true
    },
    onRegisteredSW(_url, registration) {
      // A tab can stay open for days; look for a new deployment periodically.
      if (registration) setInterval(() => void registration.update(), updateHourly)
    },
    onRegisterError(error: unknown) {
      console.warn('Could not register the service worker.', error)
    },
  })
}

/** Registers the service worker in production browsers. Safe to call more than once. */
export function initializePwa(): Promise<void> {
  return initialization ??= register()
}

function applyUpdate(): Promise<void> {
  updateReady.value = false
  // Activates the waiting worker, then reloads every tab of this app.
  return updateServiceWorker?.(true) ?? Promise.resolve()
}

function dismissUpdate(): void {
  updateReady.value = false
}

export function usePwa() {
  return { updateReady: readonly(updateReady), applyUpdate, dismissUpdate }
}
