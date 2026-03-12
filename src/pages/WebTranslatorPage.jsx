import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe, ExternalLink, Info } from 'lucide-react'
import { LanguageSelect, StatusLine } from '../components/Shared'
import { fadeUp } from '../motionVariants'
import { useTranslation } from '../contexts/TranslationContext'
import { API_BASE } from '../config'

const cardGlass = `bg-[#110f1e]/80 backdrop-blur-md border border-[#2d2455]
                   rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]`

export default function WebTranslatorPage() {
    const { t } = useTranslation()
    const [url, setUrl] = useState('')
    const [lang, setLang] = useState('Hindi')
    const [status, setStatus] = useState({ msg: '', cls: '' })
    const [focused, setFocused] = useState(false)

    function openProxy() {
        if (!url.trim()) { setStatus({ msg: t('Please enter a URL.'), cls: 'err' }); return }
        const proxied = `${API_BASE}/proxy?url=${encodeURIComponent(url.trim())}&target_language=${encodeURIComponent(lang)}`
        setStatus({ msg: `${t('Opening proxy for')} → ${lang}`, cls: 'busy' })
        window.open(proxied, '_blank')
        setTimeout(() => setStatus({ msg: t('Tab opened. Translation may take 30–90 sec for large pages.'), cls: 'ok' }), 400)
    }

    return (
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="max-w-2xl mx-auto">
            <div className={`${cardGlass} p-7`}>

                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <motion.div
                        className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg"
                        whileHover={{ scale: 1.12, rotate: 8 }}
                        whileTap={{ scale: 0.9 }}
                        style={{ boxShadow: '0 4px 20px rgba(6,182,212,0.45)' }}
                    >
                        <Globe size={20} className="text-white" />
                    </motion.div>
                    <div>
                        <h2 className="text-lg font-bold text-white">{t('Web Page Translator')}</h2>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full text-white bg-gradient-to-r from-cyan-500 to-blue-600">PROXY</span>
                    </div>
                </div>

                {/* Enhanced URL input */}
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2" htmlFor="proxyUrl">
                    {t('URL to Translate')}
                </label>
                <div className="relative mb-4 group">
                    <motion.div
                        className="absolute inset-y-0 left-4 flex items-center pointer-events-none z-10"
                        animate={{ color: focused ? '#22d3ee' : '#6b7280' }}
                    >
                        <Globe size={16} />
                    </motion.div>
                    <motion.input
                        id="proxyUrl"
                        type="url"
                        className="w-full pl-11 pr-16 py-3.5 rounded-2xl text-sm text-slate-100
                       bg-[#0b1829] border-2 border-[#1e3050] outline-none font-[Poppins]
                       transition-all duration-300 placeholder:text-slate-600
                       focus:border-cyan-500 focus:shadow-[0_0_0_4px_rgba(6,182,212,0.12)]
                       hover:border-[#2a4060]"
                        placeholder={t('https://www.example.com')}
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        onFocus={() => setFocused(true)}
                        onBlur={() => setFocused(false)}
                        onKeyDown={e => e.key === 'Enter' && openProxy()}
                        whileFocus={{ scale: 1.005 }}
                    />
                    <AnimatePresence>
                        {url && (
                            <motion.div
                                className="absolute inset-y-0 right-3 flex items-center"
                                initial={{ opacity: 0, x: 8 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 8 }}
                            >
                                <span className="text-[10px] text-cyan-400 font-bold bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-full tracking-wider">
                                    {t('READY')}
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <LanguageSelect id="proxyLang" label={t('Target Language')} value={lang} onChange={setLang} />

                {/* Translate button */}
                <motion.button
                    onClick={openProxy}
                    whileHover={{ scale: 1.02, y: -2, boxShadow: '0 8px 30px rgba(6,182,212,0.55)' }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full justify-center inline-flex items-center gap-2 px-5 py-3 rounded-xl
                     font-semibold text-sm text-white bg-gradient-to-r from-cyan-500 to-blue-600
                     shadow-[0_4px_15px_rgba(6,182,212,0.4)]
                     transition-all duration-200 cursor-pointer border-none"
                >
                    <ExternalLink size={15} /> {t('Translate Website')}
                </motion.button>

                <StatusLine msg={status.msg} cls={status.cls} />

                {/* Info box */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-5 flex gap-3 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20"
                >
                    <Info size={16} className="text-blue-400 shrink-0 mt-0.5" />
                    <div>
                        <p className="text-xs font-bold text-blue-300 mb-1">{t('How it works')}</p>
                        <p className="text-xs text-slate-400 leading-relaxed">
                            {t('The translated page opens in a new tab via the Bhashini proxy server. Navigation links are automatically rewritten so you can browse the entire website in your chosen Indic language.')}
                        </p>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    )
}
