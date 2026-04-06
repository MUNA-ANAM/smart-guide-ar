import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { AppSettings, Building, getBuildings, getSettings, saveBuildings, saveSettings } from '../utils/storage'
import { Lang, t as translate } from '../utils/i18n'

interface AppContextType {
  settings: AppSettings
  buildings: Building[]
  updateSettings: (s: Partial<AppSettings>) => void
  setBuildings: (b: Building[]) => void
  t: (key: Parameters<typeof translate>[1]) => string
  speak: (text: string) => void
  stopSpeaking: () => void
  isSpeaking: boolean
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void
  toastMsg: { msg: string; type: string } | null
  installPrompt: BeforeInstallPromptEvent | null
  installApp: () => void
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(getSettings)
  const [buildings, setBuildingsState] = useState<Building[]>(getBuildings)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [toastMsg, setToastMsg] = useState<{ msg: string; type: string } | null>(null)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  useEffect(() => {
    document.documentElement.lang = settings.lang
    document.documentElement.dir = settings.lang === 'ar' ? 'rtl' : 'ltr'
    document.body.classList.toggle('ltr', settings.lang === 'en')
    document.body.classList.toggle('high-contrast', settings.highContrast)
    document.body.classList.toggle('large-text', settings.largeText)
  }, [settings.lang, settings.highContrast, settings.largeText])

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial }
      saveSettings(next)
      return next
    })
  }, [])

  const setBuildings = useCallback((b: Building[]) => {
    setBuildingsState(b)
    saveBuildings(b)
  }, [])

  const t = useCallback((key: Parameters<typeof translate>[1]) => {
    return translate(settings.lang as Lang, key)
  }, [settings.lang])

  const speak = useCallback((text: string) => {
    if (!settings.voiceEnabled) return
    window.speechSynthesis?.cancel()
    const utt = new SpeechSynthesisUtterance(text)
    utt.lang = settings.lang === 'ar' ? 'ar-SA' : 'en-US'
    utt.rate = 0.9
    utt.pitch = 1
    utt.onstart = () => setIsSpeaking(true)
    utt.onend = () => setIsSpeaking(false)
    utt.onerror = () => setIsSpeaking(false)
    window.speechSynthesis?.speak(utt)
  }, [settings.voiceEnabled, settings.lang])

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel()
    setIsSpeaking(false)
  }, [])

  const toast = useCallback((msg: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMsg({ msg, type })
    setTimeout(() => setToastMsg(null), 3500)
  }, [])

  const installApp = useCallback(async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') setInstallPrompt(null)
  }, [installPrompt])

  return (
    <AppContext.Provider value={{ settings, buildings, updateSettings, setBuildings, t, speak, stopSpeaking, isSpeaking, toast, toastMsg, installPrompt, installApp }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
