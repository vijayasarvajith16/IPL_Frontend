import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, Music, Loader2, ArrowLeftRight } from 'lucide-react'
import { LanguageSelect, StatusLine } from '../components/Shared'
import { fadeUp } from '../motionVariants'

const API_BASE = 'http://localhost:8000/api/v1'

const cardGlass = `bg-[#110f1e]/80 backdrop-blur-md border border-[#2d2455]
                   rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]`

/* Animated audio waveform bars */
function AudioWaveform() {
    const heights = [8, 16, 24, 18, 30, 14, 22, 28, 12, 20]
    return (
        <div className="flex items-end gap-0.5 h-8">
            {heights.map((h, i) => (
                <motion.div
                    key={i}
                    className="w-1 rounded-full bg-gradient-to-t from-amber-500 to-orange-400"
                    animate={{ scaleY: [1, 2, 0.5, 1.8, 1] }}
                    transition={{ duration: 0.8 + i * 0.07, repeat: Infinity, ease: 'easeInOut', delay: i * 0.06 }}
                    style={{ height: h, originY: 1 }}
                />
            ))}
        </div>
    )
}

export default function TextToSpeechPage() {
    const [text, setText] = useState('')
    const [srcLang, setSrcLang] = useState('English')
    const [tgtLang, setTgtLang] = useState('Hindi')
    const [swapDeg, setSwapDeg] = useState(0)
    const [status, setStatus] = useState({ msg: '', cls: '' })
    const [loading, setLoading] = useState(false)
    const [audioUrl, setAudioUrl] = useState(null)

    function swapLangs() {
        setSwapDeg(d => d + 180)
        const tmp = srcLang; setSrcLang(tgtLang); setTgtLang(tmp)
    }

    async function doTTS() {
        if (!text.trim()) { setStatus({ msg: 'Please enter text.', cls: 'err' }); return }
        setLoading(true); setAudioUrl(null)
        setStatus({ msg: '⏳ Generating audio…', cls: 'busy' })
        try {
            const res = await fetch(`${API_BASE}/tts`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: text.trim(), source_language: srcLang, target_language: tgtLang }),
            })
            if (!res.ok) throw new Error((await res.json()).detail || res.statusText)
            setAudioUrl(URL.createObjectURL(await res.blob()))
            setStatus({ msg: '✅ Audio ready. Press play!', cls: 'ok' })
        } catch (e) {
            setStatus({ msg: '❌ ' + e.message, cls: 'err' })
        } finally { setLoading(false) }
    }

    return (
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="max-w-2xl mx-auto">
            <div className={`${cardGlass} p-7`}>

                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <motion.div
                        className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg"
                        whileHover={{ scale: 1.12, rotate: 8 }}
                        whileTap={{ scale: 0.9 }}
                        style={{ boxShadow: '0 4px 20px rgba(245,158,11,0.45)' }}
                    >
                        <Volume2 size={20} className="text-white" />
                    </motion.div>
                    <div>
                        <h2 className="text-lg font-bold text-white">Text to Speech</h2>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full text-white bg-gradient-to-r from-amber-500 to-orange-500">INDIC TTS</span>
                    </div>
                </div>

                {/* Enhanced textarea */}
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest" htmlFor="ttsInput">
                            Text to Speak
                        </label>
                        <motion.span animate={{ color: text.length > 800 ? '#f87171' : '#6b7280' }} className="text-xs font-medium tabular-nums">
                            {text.length} / 1000
                        </motion.span>
                    </div>
                    <div className="relative group">
                        <textarea
                            id="ttsInput"
                            rows={6}
                            maxLength={1000}
                            className="w-full px-4 py-3.5 rounded-2xl text-sm text-slate-100
                         bg-[#1a1100] border-2 border-[#3a2800] outline-none font-[Poppins]
                         resize-none transition-all duration-300 placeholder:text-slate-600 leading-relaxed
                         focus:border-amber-500 focus:shadow-[0_0_0_4px_rgba(245,158,11,0.12)]
                         hover:border-[#4a3500]"
                            placeholder="Type or paste text to convert to speech… (max 1000 characters)"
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
                                    <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">READY</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Language selectors with animated swap */}
                <div className="flex items-end gap-2 mb-4">
                    <LanguageSelect id="ttsSrc" label="Source Language" value={srcLang} onChange={setSrcLang} withEnglish className="flex-1 !mb-0" />
                    <motion.button
                        onClick={swapLangs}
                        title="Swap languages"
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.88 }}
                        className="mb-4 w-10 h-10 flex items-center justify-center rounded-xl shrink-0
                       border border-[#2d2455] bg-[#1a1730] text-amber-400 cursor-pointer
                       hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-300
                       transition-colors duration-200"
                    >
                        <motion.div animate={{ rotate: swapDeg }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}>
                            <ArrowLeftRight size={16} />
                        </motion.div>
                    </motion.button>
                    <LanguageSelect id="ttsTgt" label="Target Language" value={tgtLang} onChange={setTgtLang} withEnglish className="flex-1 !mb-0" />
                </div>

                {/* Generate button */}
                <motion.button
                    onClick={doTTS}
                    disabled={loading}
                    whileHover={!loading ? { scale: 1.02, y: -2, boxShadow: '0 8px 30px rgba(245,158,11,0.55)' } : {}}
                    whileTap={!loading ? { scale: 0.97 } : {}}
                    className="w-full justify-center inline-flex items-center gap-2 px-5 py-3 rounded-xl
                     font-semibold text-sm text-white bg-gradient-to-r from-amber-500 to-orange-500
                     shadow-[0_4px_15px_rgba(245,158,11,0.4)]
                     transition-all duration-200 cursor-pointer border-none
                     disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading
                        ? <><motion.div animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}><Loader2 size={16} /></motion.div> Generating…</>
                        : <><Music size={15} /> Generate Audio</>}
                </motion.button>

                <StatusLine msg={status.msg} cls={status.cls} />

                {/* Audio player with waveform */}
                <AnimatePresence>
                    {audioUrl && (
                        <motion.div
                            initial={{ opacity: 0, y: 16, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.4 }}
                            className="mt-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/25
                         shadow-[0_0_30px_rgba(245,158,11,0.1)]"
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                                    <Volume2 size={12} /> Audio Ready
                                </p>
                                <AudioWaveform />
                            </div>
                            <audio controls autoPlay src={audioUrl} className="w-full rounded-xl" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    )
}
