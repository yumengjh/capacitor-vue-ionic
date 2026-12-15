import { App } from '@capacitor/app'
import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Clipboard } from '@capacitor/clipboard'
import { Preferences } from '@capacitor/preferences'

const detectedPlatform = Capacitor.getPlatform()
const platform = detectedPlatform === 'android' || detectedPlatform === 'ios' ? detectedPlatform : 'web'

export const runtime = {
  platform,
  isNative: platform !== 'web',
} as const

const appLaunch = registerPlugin<{
  finish(): Promise<void>
}>('AppLaunch')

const systemBarBackdrop = registerPlugin<{
  setColor(options: { color: string }): Promise<void>
}>('SystemBarBackdrop')

export const native = {
  app: {
    finishLaunch(): Promise<void> {
      return appLaunch.finish()
    },
    async connectBackButton(): Promise<void> {
      if (runtime.platform !== 'android') return

      // Subscribing makes Capacitor emit the document event that Ionic consumes.
      await App.addListener('backButton', () => undefined)
    },
    minimize(): Promise<void> {
      return App.minimizeApp()
    },
  },
  preferences: {
    async get(key: string): Promise<string | null> {
      const { value } = await Preferences.get({ key })
      return value
    },
    set(key: string, value: string): Promise<void> {
      return Preferences.set({ key, value })
    },
  },
  clipboard: {
    async write(text: string): Promise<void> {
      if (runtime.isNative) {
        await Clipboard.write({ string: text })
        return
      }

      const clipboard = navigator.clipboard
      if (!clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable in this browser.')
      }
      await clipboard.writeText(text)
    },
  },
  systemBars: {
    async setStyle(theme: 'light' | 'dark', backgroundColor: string): Promise<void> {
      if (!runtime.isNative) return

      // The enum describes the background and selects a contrasting foreground.
      const style = theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light
      try {
        await SystemBars.setStyle({ style })
      } finally {
        // SystemBars resets the decor background when it changes the foreground.
        if (runtime.platform === 'android') {
          await systemBarBackdrop.setColor({ color: backgroundColor })
        }
      }
    },
  },
}
