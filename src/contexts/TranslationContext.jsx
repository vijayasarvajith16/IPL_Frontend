/**
 * TranslationContext.jsx
 * ──────────────────────
 * Provides global language state and the `t()` translation helper.
 *
 * Usage:
 *   const { t, lang, setLang } = useTranslation()
 *   <h1>{t('Dashboard')}</h1>
 *
 * • t() returns the original text synchronously on first call,
 *   then triggers a background fetch and re-renders once ready.
 * • Language preference is persisted to localStorage.
 */

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { translateText } from '../services/bhashiniTranslation'

// ── Context ────────────────────────────────────────────────────────────────
const TranslationContext = createContext({
    lang: 'en',
    setLang: () => { },
    t: (text) => text,
    isTranslating: false,
})

const LS_LANG_KEY = 'ilp_ui_lang'

// ── Provider ───────────────────────────────────────────────────────────────
export function TranslationProvider({ children }) {
    const [lang, setLangState] = useState(
        () => localStorage.getItem(LS_LANG_KEY) || 'en'
    )
    // Map of originalText → translatedText for current lang
    const [translations, setTranslations] = useState({})
    const [isTranslating, setIsTranslating] = useState(false)

    // Track in-flight requests to avoid duplicate fetches
    const inFlight = useRef(new Set())

    // Clear translations when language changes
    const setLang = useCallback((newLang) => {
        if (newLang === lang) return
        setLangState(newLang)
        setTranslations({})
        inFlight.current.clear()
        try { localStorage.setItem(LS_LANG_KEY, newLang) } catch { /* ignore */ }
    }, [lang])

    /**
     * t(text) — core translation function.
     * Returns the translated text if already cached, otherwise returns original
     * text immediately and fires a background request to populate the cache.
     */
    const t = useCallback((text) => {
        if (!text || lang === 'en') return text
        if (translations[text] !== undefined) return translations[text]

        // Kick off background fetch if not already in-flight for this text
        if (!inFlight.current.has(text)) {
            inFlight.current.add(text)
            setTimeout(() => {
                setIsTranslating(true)
                translateText(text, lang).then((translated) => {
                    setTranslations(prev => ({ ...prev, [text]: translated }))
                    inFlight.current.delete(text)
                    if (inFlight.current.size === 0) setIsTranslating(false)
                })
            }, 0)
        }

        return text // return original while loading
    }, [lang, translations])

    // When language changes, reset translations state
    useEffect(() => {
        setTranslations({})
        inFlight.current.clear()
        setIsTranslating(false)
    }, [lang])

    return (
        <TranslationContext.Provider value={{ lang, setLang, t, isTranslating }}>
            {children}
        </TranslationContext.Provider>
    )
}

// ── Hook ───────────────────────────────────────────────────────────────────
export function useTranslation() {
    return useContext(TranslationContext)
}
