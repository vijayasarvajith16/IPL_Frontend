import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mic, Globe, FileText, Volume2, MessagesSquare, ArrowRight, Files } from 'lucide-react'
import { staggerContainer, cardItem, fadeUp } from '../motionVariants'
import { useTranslation } from '../contexts/TranslationContext'

const features = [
    { to: '/real-time-audio', Icon: Mic, title: 'Real-Time Audio', badge: 'WEBSOCKET', desc: 'Upload a WAV file and get real-time translated speech streamed back via WebSocket with live audio playback.', gradient: 'from-violet-600 to-purple-500', glow: 'rgba(127,19,236,0.35)', border: 'border-violet-500/40' },
    { to: '/web-translator', Icon: Globe, title: 'Web Translator', badge: 'PROXY', desc: 'Paste any URL to load a fully translated version of the web page in your chosen Indic language.', gradient: 'from-cyan-500 to-blue-600', glow: 'rgba(6,182,212,0.35)', border: 'border-cyan-500/40' },
    { to: '/text-translate', Icon: FileText, title: 'Text Translate', badge: 'REST', desc: 'Type or paste English text and get instant neural machine translation to any of 22 official Indian languages.', gradient: 'from-emerald-500 to-teal-600', glow: 'rgba(16,185,129,0.35)', border: 'border-emerald-500/40' },
    { to: '/tts', Icon: Volume2, title: 'Text to Speech', badge: 'INDIC TTS', desc: 'Convert text into natural-sounding Indic speech using our neural TTS engines.', gradient: 'from-amber-500 to-orange-500', glow: 'rgba(245,158,11,0.35)', border: 'border-amber-500/40' },
    { to: '/conversation', Icon: MessagesSquare, title: 'Conversation', badge: 'BIDIRECTIONAL', desc: 'Real-time bidirectional voice translation between two speakers using different Indic languages.', gradient: 'from-pink-500 to-rose-600', glow: 'rgba(236,72,153,0.35)', border: 'border-pink-500/40' },
]

/* Waveform bars for audio decoration */
function WaveBar({ delay }) {
    return (
        <motion.div
            className="w-0.5 rounded-full bg-gradient-to-t from-violet-600 to-purple-400"
            animate={{ scaleY: [1, 2.5, 0.6, 1.8, 1] }}
            transition={{ duration: 1.2, repeat: Infinity, delay, ease: 'easeInOut' }}
            style={{ height: 12, originY: 1 }}
        />
    )
}

export default function Dashboard() {
    const navigate = useNavigate()
    const { t } = useTranslation()

    const features = [
        { to: '/real-time-audio', Icon: Mic, title: t('Real-Time Audio'), badge: 'WEBSOCKET', desc: t('Upload a WAV file and get real-time translated speech streamed back via WebSocket with live audio playback.'), gradient: 'from-violet-600 to-purple-500', glow: 'rgba(127,19,236,0.35)', border: 'border-violet-500/40' },
        { to: '/web-translator', Icon: Globe, title: t('Web Translator'), badge: 'PROXY', desc: t('Paste any URL to load a fully translated version of the web page in your chosen Indic language.'), gradient: 'from-cyan-500 to-blue-600', glow: 'rgba(6,182,212,0.35)', border: 'border-cyan-500/40' },
        { to: '/text-translate', Icon: FileText, title: t('Text Translate'), badge: 'REST', desc: t('Type or paste English text and get instant neural machine translation to any of 22 official Indian languages.'), gradient: 'from-emerald-500 to-teal-600', glow: 'rgba(16,185,129,0.35)', border: 'border-emerald-500/40' },
        { to: '/tts', Icon: Volume2, title: t('Text to Speech'), badge: 'INDIC TTS', desc: t('Convert text into natural-sounding Indic speech using our neural TTS engines.'), gradient: 'from-amber-500 to-orange-500', glow: 'rgba(245,158,11,0.35)', border: 'border-amber-500/40' },
        { to: '/conversation', Icon: MessagesSquare, title: t('Conversation'), badge: 'BIDIRECTIONAL', desc: t('Real-time bidirectional voice translation between two speakers using different Indic languages.'), gradient: 'from-pink-500 to-rose-600', glow: 'rgba(236,72,153,0.35)', border: 'border-pink-500/40' },
        { to: '/doc-translate', Icon: Files, title: t('Doc Translate'), badge: 'PDF·DOCX·TXT', desc: t('Upload a PDF, DOCX, or TXT document and receive a fully translated version in any of 22 official Indic languages.'), gradient: 'from-blue-500 to-indigo-600', glow: 'rgba(79,70,229,0.35)', border: 'border-indigo-500/40' },
    ]

    return (
        <div className="max-w-6xl mx-auto">

            {/* ── Hero Banner ── */}
            <motion.div
                variants={fadeUp}
                initial="initial"
                animate="animate"
                className="relative rounded-3xl overflow-hidden mb-6 min-h-[200px]"
            >
                <img src="/lang-hero.png" alt="Indian Language Scripts" className="w-full h-52 object-cover opacity-80" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#07050f]/90 via-[#07050f]/60 to-transparent flex flex-col justify-center px-8">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15, duration: 0.5 }}
                        className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-300 via-purple-300 to-pink-300 bg-clip-text text-transparent mb-1"
                    >
                        🌐 {t('Translation Hub')}
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-slate-400 text-sm font-medium"
                    >
                        {t('Real-time Speech · Web Proxy · Text Translation · Text-to-Speech · Conversation Mode')}
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45 }}
                        className="flex gap-2 mt-3"
                    >
                        {['हिन्दी', 'தமிழ்', 'తెలుగు', 'বাংলা', 'ਪੰਜਾਬੀ', 'ಕನ್ನಡ'].map((s, i) => (
                            <motion.span
                                key={s}
                                whileHover={{ scale: 1.12, y: -2 }}
                                className="hero-badge px-2.5 py-0.5 text-xs font-bold rounded-full bg-white/10 border border-white/20 backdrop-blur-sm cursor-default"
                            >
                                {s}
                            </motion.span>
                        ))}
                    </motion.div>
                </div>
                {/* Decorative waveform */}
                <div className="absolute bottom-4 right-6 flex items-end gap-0.5 opacity-40">
                    {[0, 0.15, 0.3, 0.1, 0.25, 0.05, 0.2, 0.35, 0.07, 0.18].map((d, i) => <WaveBar key={i} delay={d} />)}
                </div>
            </motion.div>

            {/* ── Language Ticker ── */}
            <div className="relative overflow-hidden mb-8 py-3 rounded-2xl bg-[#110f1e] border border-[#2d2455]">
                <style>{`
          @keyframes ticker { 0% { transform:translateX(0) } 100% { transform:translateX(-50%) } }
          .lang-ticker { animation: ticker 28s linear infinite; }
          .lang-ticker:hover { animation-play-state: paused; }
        `}</style>
                <div className="flex lang-ticker whitespace-nowrap w-max gap-0">
                    {[
                        { s: 'नमस्ते', n: 'Hindi', c: '#f97316' }, { s: 'வணக்கம்', n: 'Tamil', c: '#06b6d4' },
                        { s: 'నమస్తే', n: 'Telugu', c: '#8b5cf6' }, { s: 'নমস্কার', n: 'Bengali', c: '#ec4899' },
                        { s: 'ನಮಸ್ಕಾರ', n: 'Kannada', c: '#a78bfa' }, { s: 'നമസ്കാരം', n: 'Malayalam', c: '#10b981' },
                        { s: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', n: 'Punjabi', c: '#f59e0b' }, { s: 'નમસ્તે', n: 'Gujarati', c: '#34d399' },
                        { s: 'नमस्कार', n: 'Marathi', c: '#fb7185' }, { s: 'ନମସ୍କାର', n: 'Odia', c: '#38bdf8' },
                        { s: 'নমস্কাৰ', n: 'Assamese', c: '#c084fc' }, { s: 'آداب', n: 'Urdu', c: '#fbbf24' },
                        { s: 'प्रणाम', n: 'Sanskrit', c: '#4ade80' }, { s: 'नमस्ते', n: 'Dogri', c: '#f472b6' },
                        { s: 'ꯍꯥꯌ', n: 'Manipuri', c: '#60a5fa' }, { s: 'नमस्कार', n: 'Konkani', c: '#a3e635' },
                    ].concat([
                        { s: 'नमस्ते', n: 'Hindi', c: '#f97316' }, { s: 'வணக்கம்', n: 'Tamil', c: '#06b6d4' },
                        { s: 'నమస్తే', n: 'Telugu', c: '#8b5cf6' }, { s: 'নমস্কার', n: 'Bengali', c: '#ec4899' },
                        { s: 'ನಮಸ್ಕಾರ', n: 'Kannada', c: '#a78bfa' }, { s: 'നമസ്കാരം', n: 'Malayalam', c: '#10b981' },
                        { s: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', n: 'Punjabi', c: '#f59e0b' }, { s: 'નમસ્તે', n: 'Gujarati', c: '#34d399' },
                        { s: 'नमस्कार', n: 'Marathi', c: '#fb7185' }, { s: 'ନମସ୍କାର', n: 'Odia', c: '#38bdf8' },
                        { s: 'নমস্কাৰ', n: 'Assamese', c: '#c084fc' }, { s: 'آداب', n: 'Urdu', c: '#fbbf24' },
                        { s: 'प्रणाम', n: 'Sanskrit', c: '#4ade80' }, { s: 'नमस्ते', n: 'Dogri', c: '#f472b6' },
                        { s: 'ꯍꯥꯌ', n: 'Manipuri', c: '#60a5fa' }, { s: 'नमस्कार', n: 'Konkani', c: '#a3e635' },
                    ]).map(({ s, n, c }, i) => (
                        <motion.span key={i} whileHover={{ scale: 1.2 }} className="inline-flex flex-col items-center mx-5 cursor-default transition-transform">
                            <span className="text-lg font-bold leading-tight" style={{ color: c, textShadow: `0 0 12px ${c}55` }}>{s}</span>
                            <span className="text-[9px] font-semibold tracking-widest uppercase mt-0.5" style={{ color: `${c}99` }}>{n}</span>
                        </motion.span>
                    ))}
                </div>
            </div>

            {/* ── Feature Cards ── */}
            <div className="mb-8">
                <motion.h2
                    variants={fadeUp} initial="initial" animate="animate"
                    className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2"
                >
                    {t('Translation Modules')}
                </motion.h2>
                <motion.div
                    variants={staggerContainer} initial="initial" animate="animate"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                    {features.map(({ to, Icon, title, badge, desc, gradient, glow, border }) => (
                        <motion.div
                            key={to}
                            variants={cardItem}
                            onClick={() => navigate(to)}
                            whileHover={{ y: -6, boxShadow: `0 20px 60px ${glow}`, transition: { duration: 0.2 } }}
                            whileTap={{ scale: 0.97 }}
                            className={`bg-[#110f1e] border ${border} rounded-2xl p-5 cursor-pointer group
                          transition-colors duration-200`}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <motion.div
                                    className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br ${gradient} shadow-lg`}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <Icon size={22} className="text-white" />
                                </motion.div>
                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full text-white bg-gradient-to-r ${gradient}`}>{badge}</span>
                            </div>
                            <h3 className="font-bold text-white text-base mb-1.5">{title}</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
                            <div className={`mt-4 flex items-center gap-1.5 text-sm font-bold bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
                                {t('Open')} <motion.div whileHover={{ x: 4 }} className="inline-flex"><ArrowRight size={14} className="shrink-0 opacity-70" style={{ stroke: 'currentColor' }} /></motion.div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>

            {/* ── Language Mosaic ── */}
            <motion.div
                variants={fadeUp} initial="initial" animate="animate"
                transition={{ delay: 0.3 }}
                className="rounded-3xl overflow-hidden border border-[#2d2455] shadow-[0_8px_40px_rgba(0,0,0,0.35)]"
            >
                <img src="/lang-mosaic-new.png" alt="Indian Language Mosaic" className="w-full h-56 object-cover" />
                <div className="bg-[#110f1e] p-5">
                    <h3 className="font-bold text-white mb-1 text-base">{t('22+ Official Indian Languages Supported')}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        {t('Bhashini covers all 22 languages listed in the 8th Schedule — Hindi, Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati, Odia, Punjabi, Assamese, Marathi, Urdu, Sanskrit, Nepali, Bodo, Dogri, Kashmiri, Konkani, Maithili, Manipuri, Santali, and Sindhi.')}
                    </p>
                </div>
            </motion.div>
        </div>
    )
}
