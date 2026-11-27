import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from '../data/translations'

const LangContext = createContext(null)
const storageKey = 'ronginchobi-language'

function readLanguage() {
  try {
    return localStorage.getItem(storageKey) === 'bn' ? 'bn' : 'en'
  } catch {
    return 'en'
  }
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(readLanguage)
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(storageKey, lang)
    } catch {
      // Keep the current language usable when storage is disabled.
    }
  }, [lang])

  const value = useMemo(() => ({
    lang, setLang, t: translations[lang], locale: lang === 'bn' ? 'bn-IN' : 'en-IN',
  }), [lang])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}
