import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, Languages, Loader2, ArrowLeftRight } from 'lucide-react'
import { LanguageSelect, StatusLine } from '../components/Shared'
import { fadeUp, hoverLift, tapPress } from '../motionVariants'
import { useTranslation } from '../contexts/TranslationContext'
import { API_BASE } from '../config'

const cardGlass = `bg-[#110f1e]/80 backdrop-blur-md border border-[#2d2455]
                   rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]`

export default function TextTranslatePage() {
    const { t } = useTranslation()
    const [text, setText] = useState('')
    const [srcLang, setSrcLang] = useState('English')
    const [lang, setLang] = useState('Hindi')
    const [output, setOutput] = useState('')
    const [status, setStatus] = useState({ msg: '', cls: '' })
    const [loading, setLoading] = useState(false)
    const [swapping, setSwapping] = useState(false)
    const [swapDeg, setSwapDeg] = useState(0)

    function swapLangs() {
        setSwapDeg(d => d + 180)
        setSwapping(true)
        setTimeout(() => setSwapping(false), 450)
        const tmp = srcLang
        setSrcLang(lang)
        // Guard: English is valid as source but NOT as translation target
        setLang(tmp === 'English' ? 'Hindi' : tmp)
        if (output) { setText(output); setOutput('') }
    }

    // ── Debounce guard — prevents double-submissions to the GPU ───────────────
    const debounceRef = useRef(null)

    const doTranslate = useCallback(async () => {
        if (debounceRef.current) return  // block if a call is already in-flight
        if (!text.trim()) { setStatus({ msg: t('Please enter some text.'), cls: 'err' }); return }
        debounceRef.current = true
        setLoading(true); setOutput(''); setStatus({ msg: '⏳ ' + t('Translating…'), cls: 'busy' })
        try {
            const res = await fetch(`${API_BASE}/translate-text`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: text.trim(), source_language: srcLang, target_language: lang }),
            })
            if (!res.ok) throw new Error((await res.json()).detail || res.statusText)
            const data = await res.json()
            setOutput(data.translation)
            setStatus({ msg: `✅ ${t('Translated to')} ${lang}.`, cls: 'ok' })
        } catch (e) {
            setStatus({ msg: '❌ ' + e.message, cls: 'err' })
        } finally {
            setLoading(false)
            // Release debounce lock after 500ms to allow next submission
            setTimeout(() => { debounceRef.current = null }, 500)
        }
    }, [text, srcLang, lang])

    return (
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="max-w-2xl mx-auto">
            <div className={`${cardGlass} p-7`}>

                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <motion.div
                        className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg"
                        whileHover={{ scale: 1.12, rotate: 8 }}
                        whileTap={{ scale: 0.9 }}
                        style={{ boxShadow: '0 4px 20px rgba(16,185,129,0.4)' }}
                    >
                        <FileText size={20} className="text-white" />
                    </motion.div>
                    <div>
                        <h2 className="text-lg font-bold text-white">{t('Text Translation')}</h2>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full text-white bg-gradient-to-r from-emerald-500 to-teal-600">REST</span>
                    </div>
                </div>

                {/* Enhanced textarea */}
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest" htmlFor="t2tInput">
                            {t('English Text')}
                        </label>
                        <motion.span
                            animate={{ color: text.length > 800 ? '#f87171' : '#6b7280' }}
                            className="text-xs font-medium tabular-nums"
                        >
                            {text.length} / 1000
                        </motion.span>
                    </div>
                    <div className="relative group">
                        <motion.textarea
                            id="t2tInput"
                            rows={6}
                            maxLength={1000}
                            className="w-full px-4 py-3.5 rounded-2xl text-sm text-slate-100
                         bg-[#071a12] border-2 border-[#0e3020] outline-none font-[Poppins]
                         resize-none transition-all duration-300 placeholder:text-slate-600 leading-relaxed
                         focus:border-emerald-500 focus:shadow-[0_0_0_4px_rgba(16,185,129,0.12)]
                         hover:border-[#174030]"
                            placeholder={t('Type or paste your English text here…')}
                            value={text}
                            onChange={e => setText(e.target.value)}
                        />
                        <AnimatePresence>
                            {text && (
                                <motion.div
                                    className="absolute bottom-3 right-3"
                                    initial={{ opacity: 0, scale: 0.7 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.7 }}
                                >
                                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
                                        {t('READY')}
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Language row with animated swap */}
                <div className="flex items-end gap-2 mb-4">
                    <LanguageSelect id="t2tSrc" label={t('Source Language')} value={srcLang} onChange={setSrcLang} withEnglish className="flex-1 !mb-0" />
                    <motion.button
                        onClick={swapLangs}
                        title={t('Swap languages')}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.88 }}
                        className="mb-4 w-10 h-10 flex items-center justify-center rounded-xl shrink-0
                       border border-[#2d2455] bg-[#1a1730] text-emerald-400 cursor-pointer
                       hover:border-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-300
                       transition-colors duration-200"
                    >
                        <motion.div animate={{ rotate: swapDeg }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}>
                            <ArrowLeftRight size={16} />
                        </motion.div>
                    </motion.button>
                    <LanguageSelect id="t2tLang" label={t('Target Language')} value={lang} onChange={setLang} className="flex-1 !mb-0" />
                </div>

                {/* Translate button */}
                <motion.button
                    onClick={doTranslate}
                    disabled={loading}
                    whileHover={!loading ? { scale: 1.02, y: -2, boxShadow: '0 8px 30px rgba(16,185,129,0.55)' } : {}}
                    whileTap={!loading ? { scale: 0.97 } : {}}
                    className="w-full justify-center inline-flex items-center gap-2 px-5 py-3 rounded-xl
                     font-semibold text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-600
                     shadow-[0_4px_15px_rgba(16,185,129,0.4)]
                     transition-all duration-200 cursor-pointer border-none
                     disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading
                        ? <><motion.div animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}><Loader2 size={16} /></motion.div> {t('Translating…')}</>
                        : <><Languages size={15} /> {t('Translate')}</>}
                </motion.button>

                <StatusLine msg={status.msg} cls={status.cls} />

                {/* Output box with fade-in */}
                <div className="mt-5">
                    <hr className="border-t border-[#2d2455] mb-4" />
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">{t('Translation output')}</label>
                    <AnimatePresence mode="wait">
                        {output ? (
                            <motion.div
                                key="output"
                                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.35 }}
                                className="w-full min-h-[80px] p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5
                            text-sm leading-relaxed whitespace-pre-wrap text-slate-100
                            shadow-[0_0_20px_rgba(16,185,129,0.08)]"
                            >
                                {output}
                            </motion.div>
                        ) : (
                            <motion.div
                                key="placeholder"
                                className="w-full min-h-[80px] p-4 rounded-xl border border-[#2d2455] bg-[#1a1730]
                            text-sm leading-relaxed text-slate-600 italic"
                            >
                                {t('Translation will appear here…')}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    )
}
