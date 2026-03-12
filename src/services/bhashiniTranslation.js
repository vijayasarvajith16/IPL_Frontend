/**
 * reverieTranslation.js  (formerly bhashiniTranslation.js)
 * ─────────────────────────────────────────────────────────
 * Translates UI strings using the Reverie Language API.
 * Called directly from the browser — no backend proxy needed.
 *
 * Reverie endpoint : https://revapi.reverieinc.com/
 * Docs             : https://docs.reverieinc.com/
 *
 * Features:
 *  • localStorage + in-memory dual-layer cache
 *  • 50 ms micro-batching — all t() calls in one render → 1 API request
 *  • Graceful fallback: returns original text if API fails
 */

const REVERIE_API_KEY = import.meta.env.VITE_REVERIE_API_KEY
const REVERIE_APP_ID = import.meta.env.VITE_REVERIE_APP_ID
const REVERIE_ENDPOINT = '/reverie/'

// ── 22 official Indian languages ──────────────────────────────────────────
// Reverie uses ISO 639-1/3 codes as tgt_lang header values.
export const INDIAN_LANGUAGES = [
    { code: 'en', label: 'English', reverieCode: null },  // no-op
    { code: 'hi', label: 'हिन्दी', reverieCode: 'hi' },
    { code: 'ta', label: 'தமிழ்', reverieCode: 'ta' },
    { code: 'te', label: 'తెలుగు', reverieCode: 'te' },
    { code: 'bn', label: 'বাংলা', reverieCode: 'bn' },
    { code: 'mr', label: 'मराठी', reverieCode: 'mr' },
    { code: 'gu', label: 'ગુજરાતી', reverieCode: 'gu' },
    { code: 'kn', label: 'ಕನ್ನಡ', reverieCode: 'kn' },
    { code: 'ml', label: 'മലയാളം', reverieCode: 'ml' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ', reverieCode: 'pa' },
    { code: 'as', label: 'অসমীয়া', reverieCode: 'as' },
    { code: 'or', label: 'ଓଡ଼ିଆ', reverieCode: 'or' },
    { code: 'ur', label: 'اردو', reverieCode: 'ur' },
    { code: 'sa', label: 'संस्कृत', reverieCode: 'sa' },
    { code: 'ne', label: 'नेपाली', reverieCode: 'ne' },
    { code: 'kok', label: 'कोंकणी', reverieCode: 'kok' },
    { code: 'mai', label: 'मैथिली', reverieCode: 'mai' },
    { code: 'doi', label: 'डोगरी', reverieCode: 'doi' },
    { code: 'brx', label: 'बड़ो', reverieCode: 'brx' },
    { code: 'mni', label: 'ꯃꯤꯇꯩꯂꯣꯟ', reverieCode: 'mni' },
    { code: 'sat', label: 'ᱥᱟᱱᱛᱟᱲᱤ', reverieCode: 'sat' },
    { code: 'sd', label: 'سنڌي', reverieCode: 'sd' },
    { code: 'ks', label: 'کٲشُر', reverieCode: 'ks' },
]

// ── Cache helpers ──────────────────────────────────────────────────────────
const memCache = new Map()                         // "text|lang" → translated
const LS_PREFIX = 'ilp_rev_'

function lsKey(text, lang) {
    // keep localStorage keys short — use first 40 chars of a base64 digest
    return `${LS_PREFIX}${lang}_${btoa(encodeURIComponent(text)).slice(0, 40)}`
}

function getFromCache(text, lang) {
    const key = `${text}|${lang}`
    if (memCache.has(key)) return memCache.get(key)
    try {
        const v = localStorage.getItem(lsKey(text, lang))
        if (v !== null) { memCache.set(key, v); return v }
    } catch { /* localStorage may be blocked */ }
    return null
}

function setInCache(text, lang, translation) {
    memCache.set(`${text}|${lang}`, translation)
    try { localStorage.setItem(lsKey(text, lang), translation) } catch { /* ignore */ }
}

// ── Micro-batch queue ──────────────────────────────────────────────────────
// Collects all t() calls within a 50 ms window and fires ONE Reverie request.
const pendingQueue = new Map()   // langCode → Map<text, [resolve, reject][]>
let flushTimer = null

function scheduleFlush() {
    if (flushTimer) return
    flushTimer = setTimeout(flushQueue, 50)
}

async function flushQueue() {
    flushTimer = null
    if (pendingQueue.size === 0) return

    const snapshot = new Map(pendingQueue)
    pendingQueue.clear()

    for (const [langCode, textMap] of snapshot) {
        const lang = INDIAN_LANGUAGES.find(l => l.code === langCode)
        if (!lang?.reverieCode) {
            // English or unknown → resolve with originals
            for (const [text, cbs] of textMap) cbs.forEach(([res]) => res(text))
            continue
        }

        const texts = [...textMap.keys()]

        try {
            const res = await fetch(REVERIE_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'REV-API-KEY': REVERIE_API_KEY,
                    'REV-APP-ID': REVERIE_APP_ID,
                    'REV-APPNAME': 'localization',
                    'src_lang': 'en',
                    'tgt_lang': lang.reverieCode,
                    'domain': '1',            // generic / multi-domain
                },
                body: JSON.stringify({ data: texts }),
            })

            if (!res.ok) throw new Error(`Reverie API ${res.status}`)

            const json = await res.json()
            // Reverie response: { responseList: [{ inString, outString }] }
            const responseList = json?.responseList ?? []

            texts.forEach((text, i) => {
                const translated = responseList[i]?.outString || text
                setInCache(text, langCode, translated)
                textMap.get(text).forEach(([resolve]) => resolve(translated))
            })
        } catch (err) {
            console.warn('[Reverie] Translation failed, using originals:', err.message)
            // Fallback: resolve with original text so UI stays legible
            for (const [text, cbs] of textMap) cbs.forEach(([resolve]) => resolve(text))
        }
    }
}

// ── Public API ────────────────────────────────────────────────────────────
/**
 * translateText(text, langCode)
 * Returns a Promise<string> with the translated text.
 * Instantly resolves from cache if available, otherwise batches a Reverie call.
 */
export function translateText(text, langCode) {
    if (!text?.trim() || langCode === 'en') return Promise.resolve(text)

    const cached = getFromCache(text, langCode)
    if (cached !== null) return Promise.resolve(cached)

    return new Promise((resolve, reject) => {
        if (!pendingQueue.has(langCode)) pendingQueue.set(langCode, new Map())
        const textMap = pendingQueue.get(langCode)
        if (!textMap.has(text)) textMap.set(text, [])
        textMap.get(text).push([resolve, reject])
        scheduleFlush()
    })
}
