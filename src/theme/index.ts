import { readonly, ref } from 'vue'
import { native } from '../platform'

export type ThemeMode = 'light' | 'dark' | 'system'
type ResolvedTheme = Exclude<ThemeMode, 'system'>

const preferenceKey = 'theme-mode'
const mode = ref<ThemeMode>('system')
const resolvedTheme = ref<ResolvedTheme>('light')

let systemScheme: MediaQueryList | undefined
let initialization: Promise<void> | undefined
let hasUserSelection = false
let preferenceWrite = Promise.resolve()
let systemBarsUpdate = Promise.resolve()
let appearanceRevision = 0

function applyTheme(): Promise<void> {
  const theme = mode.value === 'system' ? (systemScheme?.matches ? 'dark' : 'light') : mode.value
  resolvedTheme.value = theme

  const root = document.documentElement
  root.classList.toggle('ion-palette-dark', theme === 'dark')
  const backgroundColor = getComputedStyle(root).getPropertyValue('--app-status-bar-background').trim()
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', backgroundColor)

  // Wait for the in-flight native update and skip any superseded requests.
  const revision = ++appearanceRevision
  systemBarsUpdate = systemBarsUpdate
    .then(async () => {
      if (revision === appearanceRevision) {
        await native.systemBars.setStyle(theme, backgroundColor)
      }
    })
    .catch((error: unknown) => console.warn('Could not update the native system bars.', error))
  return systemBarsUpdate
}

function onSystemSchemeChange(): void {
  void applyTheme()
}

function applyMode(): Promise<void> {
  if (mode.value === 'system' && !systemScheme) {
    systemScheme = window.matchMedia('(prefers-color-scheme: dark)')
    systemScheme.addEventListener('change', onSystemSchemeChange)
  } else if (mode.value !== 'system' && systemScheme) {
    systemScheme.removeEventListener('change', onSystemSchemeChange)
    systemScheme = undefined
  }
  return applyTheme()
}

async function restoreMode(): Promise<void> {
  const savedMode = await native.preferences.get(preferenceKey).catch((error: unknown) => {
    console.warn('Could not read the saved theme preference.', error)
    return null
  })

  if (hasUserSelection) return
  if (savedMode === 'light' || savedMode === 'dark' || savedMode === 'system') {
    mode.value = savedMode
  }
  await applyMode()
}

export function initializeTheme(): Promise<void> {
  initialization ??= restoreMode()
  return initialization
}

async function setMode(nextMode: ThemeMode): Promise<void> {
  hasUserSelection = true
  mode.value = nextMode
  const appearance = applyMode()

  const write = preferenceWrite.then(() => native.preferences.set(preferenceKey, nextMode))
  preferenceWrite = write.catch(() => undefined)
  await Promise.all([appearance, write])
}

const theme = {
  mode: readonly(mode),
  resolvedTheme: readonly(resolvedTheme),
  setMode,
}

export function useTheme() {
  return theme
}
