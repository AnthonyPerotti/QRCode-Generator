import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Language } from '../types'
import { translations, type Translations } from '../lib/i18n'

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  t: Translations
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function detectDefaultLanguage(): Language {
  try {
    const saved = localStorage.getItem('qrcode-pro-lang')
    if (saved === 'en' || saved === 'pt') return saved
  } catch {}
  return navigator.language.startsWith('pt') ? 'pt' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLang] = useState<Language>(detectDefaultLanguage)

  function setLanguage(lang: Language) {
    setLang(lang)
    try {
      localStorage.setItem('qrcode-pro-lang', lang)
    } catch {}
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
