import { useState, useRef, memo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessagesSquare, Mic, MicOff, ArrowLeftRight, Zap, Sparkles } from 'lucide-react'
import { StatusLine } from '../components/Shared'
import { fadeUp, staggerContainer, cardItem } from '../motionVariants'
import { useTranslation } from '../contexts/TranslationContext'
import { WS_BASE } from '../config'

const LANGS = ['Tamil', 'Hindi', 'Telugu', 'Bengali', 'Malayalam', 'Marathi', 'Kannada', 'Punjabi', 'Assamese', 'Gujarati', 'Odia', 'Urdu', 'Sanskrit', 'Nepali', 'Bodo', 'Dogri', 'Kashmiri', 'Konkani', 'Maithili', 'Manipuri', 'Santali', 'Sindhi']

const cardGlass = `bg-[#110f1e]/80 backdrop-blur-md border border-[#2d2455] rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]`

// ── Memoized mic ripple — only mounts once, never re-renders ──────────────────
const MicRipple = memo(function MicRipple({ color }) {
    return (
        <>
            {[0, 0.28, 0.56].map(delay => (
                <motion.span
                    key={delay}
                    className="absolute inset-0 rounded-xl"
                    style={{ border: `1.5px solid ${color}` }}
                    animate={{ scale: [1, 1.6], opacity: [0.6, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay, ease: 'easeOut' }}
                />
            ))}
        </>
    )
})

// ── TTS Mode Toggle pill selector ─────────────────────────────────────────────
const TTS_MODES = [
    { id: 'fast', label: 'Fast', icon: Zap, hint: '⚡ VITS · ~1–3s', color: 'from-pink-500 to-rose-600' },
    { id: 'expressive', label: 'Expressive', icon: Sparkles, hint: '🎭 Parler · ~10–30s', color: 'from-violet-600 to-purple-500' },
]

function TTSModeToggle({ value, onChange, t }) {
    return (
        <div className="mb-4 text-center pb-2 border-b border-[#2d2455]/40">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                {t('TTS Engine (Applies to both speakers)')}
            </label>
            <div className="flex justify-center gap-2">
                {TTS_MODES.map(({ id, label, icon: Icon, hint, color }) => {
                    const active = value === id
                    return (
                        <motion.button
                            key={id}
                            onClick={() => onChange(id)}
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.94 }}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-bold
                                cursor-pointer transition-all duration-200
                                ${active
                                    ? `bg-gradient-to-r ${color} border-transparent text-white shadow-lg`
                                    : 'border-[#2d2455] bg-[#1a1730] text-slate-400 hover:border-pink-500/60 hover:text-slate-200'}`}
                        >
                            <Icon size={12} />
                            {label}
                            {active && <span className="text-[10px] opacity-80 whitespace-nowrap ml-1">{hint}</span>}
                        </motion.button>
                    )
                })}
            </div>
        </div>
    )
}

// ── SpeakerPanel extracted as a top-level memoized component ──────────────────
// Previously defined INSIDE ConversationPage, which caused React to unmount and
// remount it on every parent state change. Extracting it here fixes that bug
// and prevents unnecessary re-renders of the chat bubbles and mic button.
const SpeakerPanel = memo(function SpeakerPanel({ id, lang, setLang, chat, gradient, accentBorder, rippleColor, isRec, onMouseDown, onMouseUp, t }) {
    return (
        <motion.div
            variants={cardItem}
            className={`flex flex-col rounded-2xl border-2 ${accentBorder} bg-[#1a1730]/60 backdrop-blur-sm p-5`}
        >
            {/* Speaker header */}
            <div className="flex items-center gap-2 mb-3">
                <motion.div
                    className={`w-3 h-3 rounded-full bg-gradient-to-br ${gradient}`}
                    animate={isRec ? { scale: [1, 1.4, 1] } : { scale: 1 }}
                    transition={{ duration: 0.8, repeat: isRec ? Infinity : 0 }}
                />
                <span className="font-bold text-sm text-white">{t('Speaker')} {id}</span>
            </div>

            {/* Language select */}
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">{t('Language')}</label>
            <select
                className="w-full px-4 py-2.5 rounded-xl border border-[#2d2455] bg-[#1a1730]
                 text-slate-100 text-sm outline-none mb-3 cursor-pointer appearance-none
                 transition-all duration-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/30"
                value={lang}
                onChange={e => setLang(e.target.value)}
            >
                {LANGS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>

            {/* Chat bubbles */}
            <div className="flex-1 min-h-[180px] max-h-[260px] overflow-y-auto bg-[#07050f]/60 rounded-xl p-3 mb-3 flex flex-col gap-2">
                {chat.length === 0 && (
                    <p className="text-xs text-slate-600 italic m-auto">{t('No messages yet…')}</p>
                )}
                <AnimatePresence>
                    {chat.map(b => (
                        <motion.div
                            key={b.id}
                            initial={{ opacity: 0, x: b.type === 'original' ? -16 : 16, scale: 0.92 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            transition={{ duration: 0.28, ease: 'easeOut' }}
                            className={`px-3 py-2 rounded-xl text-xs leading-relaxed max-w-[90%] break-words
              ${b.type === 'original'
                                    ? `bg-gradient-to-r ${gradient} bg-opacity-20 text-white self-start border border-white/10`
                                    : 'bg-indigo-500/10 text-indigo-200 self-end border border-indigo-500/20'}`}
                        >
                            {b.text}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Mic button */}
            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                className={`relative w-full rounded-xl py-3 flex items-center justify-center gap-2 font-bold text-sm
                  transition-all duration-150 cursor-pointer border-2 select-none overflow-hidden
                  ${isRec
                        ? 'border-red-500 bg-red-500/10 text-red-400'
                        : 'border-[#2d2455] bg-[#07050f] text-slate-400 hover:border-violet-500 hover:text-white'}`}
                onMouseDown={onMouseDown}
                onMouseUp={onMouseUp}
                onTouchStart={e => { e.preventDefault(); onMouseDown() }}
                onTouchEnd={e => { e.preventDefault(); onMouseUp() }}
            >
                {isRec && <MicRipple color={rippleColor} />}
                {isRec
                    ? <><motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 0.6, repeat: Infinity }}><MicOff size={15} /></motion.div> {t('Recording…')}</>
                    : <><Mic size={15} /> {t('Hold to Speak')}</>}
            </motion.button>
        </motion.div>
    )
})

export default function ConversationPage() {
    const { t } = useTranslation()
    const [langA, setLangA] = useState('Tamil')
    const [langB, setLangB] = useState('Hindi')
    const [swapDeg, setSwapDeg] = useState(0)
    const [chatA, setChatA] = useState([])
    const [chatB, setChatB] = useState([])
    const [status, setStatus] = useState({ msg: '', cls: '' })
    const [recSpeaker, setRecSpeaker] = useState(null)
    const [ttsMode, setTtsMode] = useState('fast')

    const wsRef = useRef(null); const mediaRef = useRef(null); const chunksRef = useRef([])
    const acRef = useRef(null); const audioQRef = useRef([]); const nextRef = useRef(0)
    const playedRef = useRef(false); const srRef = useRef(24000)
    // ── WebSocket timeout — clears UI if server takes > 60 s on a turn ─────────
    const wsTimeoutRef = useRef(null)

    const s = (msg, cls = '') => setStatus({ msg, cls })

    function ensureAC() {
        try {
            if (!acRef.current) acRef.current = new (window.AudioContext || window.webkitAudioContext)()
            else if (acRef.current.state === 'suspended') acRef.current.resume()
        } catch (e) {
            s('❌ ' + t('Audio playback unavailable:') + ' ' + e.message, 'err')
        }
    }

    function processAudioQueue() {
        if (!acRef.current) return
        while (audioQRef.current.length > 0) {
            const buf = audioQRef.current.shift()
            const src = acRef.current.createBufferSource()
            src.buffer = buf; src.connect(acRef.current.destination)
            if (!playedRef.current) { nextRef.current = acRef.current.currentTime + 0.15; playedRef.current = true }
            src.start(nextRef.current); nextRef.current += buf.duration
        }
    }

    async function handleConvoAudio(blob) {
        ensureAC()
        const ab = await blob.arrayBuffer(); const i16 = new Int16Array(ab); const f32 = new Float32Array(i16.length)
        for (let i = 0; i < i16.length; i++) f32[i] = i16[i] / 32768
        const buf = acRef.current.createBuffer(1, f32.length, srRef.current)
        buf.getChannelData(0).set(f32); audioQRef.current.push(buf); processAudioQueue()
    }

    function ensureWS() {
        if (wsRef.current?.readyState === WebSocket.OPEN) return Promise.resolve()
        return new Promise((resolve, reject) => {
            wsRef.current = new WebSocket(`${WS_BASE}/ws/conversation`)
            wsRef.current.binaryType = 'blob'
            wsRef.current.onopen = () => { wsRef.current.send(JSON.stringify({ lang_a: langA, lang_b: langB, tts_mode: ttsMode })) }
            wsRef.current.onmessage = async ev => {
                try {
                    if (typeof ev.data === 'string') {
                        const msg = JSON.parse(ev.data)
                        if (msg.type === 'ready') { s('✅ ' + t('Connected — hold a mic button to speak.'), 'ok'); resolve() }
                        else if (msg.type === 'sample_rate') srRef.current = msg.sample_rate
                        else if (msg.type === 'text') {
                            const id = () => Date.now() + Math.random()
                            if (msg.speaker === 'A') {
                                setChatA(p => [...p, { id: id(), text: msg.original, type: 'original' }])
                                setChatB(p => [...p, { id: id(), text: msg.translation, type: 'translated' }])
                            } else {
                                setChatB(p => [...p, { id: id(), text: msg.original, type: 'original' }])
                                setChatA(p => [...p, { id: id(), text: msg.translation, type: 'translated' }])
                            }
                            s('🔊 ' + t('Playing translated audio…'), 'busy'); playedRef.current = false; audioQRef.current = []
                        }
                        else if (msg.type === 'end_of_turn') {
                            clearTimeout(wsTimeoutRef.current)
                            s('✅ ' + t('Ready for next turn.'), 'ok')
                        }
                        else if (msg.type === 'error') {
                            clearTimeout(wsTimeoutRef.current)
                            s('❌ ' + (msg.message || '?'), 'err')
                        }
                    } else { await handleConvoAudio(ev.data) }
                } catch (e) { console.error(e) }
            }
            wsRef.current.onerror = () => { clearTimeout(wsTimeoutRef.current); s(t('WebSocket error.'), 'err'); reject(new Error('WebSocket connection failed')) }
            wsRef.current.onclose = () => { wsRef.current = null; s(t('Disconnected. Press a mic button to reconnect.'), '') }
        })
    }

    function audioBufferToWav(buffer) {
        const sr = buffer.sampleRate; const data = buffer.getChannelData(0)
        const ab = new ArrayBuffer(44 + data.length * 2); const view = new DataView(ab)
        const ws = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)) }
        ws(0, 'RIFF'); view.setUint32(4, 36 + data.length * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ')
        view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
        view.setUint32(24, sr, true); view.setUint32(28, sr * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true)
        ws(36, 'data'); view.setUint32(40, data.length * 2, true); let off = 44
        for (let i = 0; i < data.length; i++, off += 2) { const s = Math.max(-1, Math.min(1, data[i])); view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true) }
        return new Blob([ab], { type: 'audio/wav' })
    }

    async function startRec(speaker) {
        try {
            await ensureWS(); ensureAC()
            setRecSpeaker(speaker); chunksRef.current = []
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            mediaRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' })
            mediaRef.current.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
            mediaRef.current.start(); s(`🎤 ${t('Recording')} ${t('Speaker')} ${speaker}…`, 'busy')
        } catch (e) { s('❌ ' + t('Mic error:') + ' ' + (e?.message || t('Connection failed')), 'err'); setRecSpeaker(null) }
    }

    async function stopRec(speaker) {
        setRecSpeaker(null)
        if (!mediaRef.current || mediaRef.current.state !== 'recording') return
        mediaRef.current.onstop = async () => {
            const webmBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
            const arrayBuf = await webmBlob.arrayBuffer()
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
            const audioBuf = await audioCtx.decodeAudioData(arrayBuf)
            const wavBlob = audioBufferToWav(audioBuf)
            if (wsRef.current?.readyState === WebSocket.OPEN) {
                s(`⏳ ${t('Processing')} ${t('Speaker')} ${speaker}…`, 'busy')
                // Start 60s timeout — clears if server stalls
                wsTimeoutRef.current = setTimeout(() => {
                    s('⏰ ' + t('Server timeout — took too long. Try again.'), 'err')
                }, 60000)
                wsRef.current.send(JSON.stringify({ speaker, source_language: speaker === 'A' ? langA : langB, target_language: speaker === 'A' ? langB : langA }))
                wsRef.current.send(wavBlob)
            }
            mediaRef.current.stream.getTracks().forEach(t => t.stop()); mediaRef.current = null
        }
        mediaRef.current.stop()
    }

    // ── useCallback — stable function refs so SpeakerPanel doesn't re-render ──
    const startRecA = useCallback(() => startRec('A'), [langA, langB])
    const stopRecA = useCallback(() => stopRec('A'), [langA, langB])
    const startRecB = useCallback(() => startRec('B'), [langA, langB])
    const stopRecB = useCallback(() => stopRec('B'), [langA, langB])

    function swapSpeakers() {
        setSwapDeg(d => d + 180)
        const tmp = langA; setLangA(langB); setLangB(tmp)
    }

    return (
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="max-w-3xl mx-auto">
            <div className={`${cardGlass} p-7`}>
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <motion.div
                        className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg"
                        whileHover={{ scale: 1.12, rotate: 8 }}
                        whileTap={{ scale: 0.9 }}
                        style={{ boxShadow: '0 4px 20px rgba(236,72,153,0.45)' }}
                    >
                        <MessagesSquare size={20} className="text-white" />
                    </motion.div>
                    <div>
                        <h2 className="text-lg font-bold text-white">{t('Conversation Mode')}</h2>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full text-white bg-gradient-to-r from-pink-500 to-rose-600">BIDIRECTIONAL</span>
                    </div>
                </div>

                <TTSModeToggle value={ttsMode} onChange={setTtsMode} t={t} />

                {/* Speaker panels + floating swap */}
                <div className="relative">
                    <motion.div
                        variants={staggerContainer}
                        initial="initial"
                        animate="animate"
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                        <SpeakerPanel
                            id="A" lang={langA} setLang={setLangA} chat={chatA}
                            gradient="from-violet-600 to-purple-500"
                            accentBorder="border-violet-500/40"
                            rippleColor="rgba(139,92,246,0.6)"
                            isRec={recSpeaker === 'A'}
                            onMouseDown={startRecA}
                            onMouseUp={stopRecA}
                            t={t}
                        />
                        <SpeakerPanel
                            id="B" lang={langB} setLang={setLangB} chat={chatB}
                            gradient="from-cyan-500 to-blue-600"
                            accentBorder="border-cyan-500/40"
                            rippleColor="rgba(6,182,212,0.6)"
                            isRec={recSpeaker === 'B'}
                            onMouseDown={startRecB}
                            onMouseUp={stopRecB}
                            t={t}
                        />
                    </motion.div>

                    {/* Centered swap button */}
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 hidden md:flex">
                        <motion.button
                            onClick={swapSpeakers}
                            title={t('Swap speaker languages')}
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.85 }}
                            className="w-9 h-9 flex items-center justify-center rounded-full
                         bg-[#07050f] border-2 border-[#2d2455] text-pink-400
                         hover:border-pink-500 hover:bg-pink-500/10 hover:text-pink-300
                         cursor-pointer transition-colors duration-200
                         shadow-[0_4px_20px_rgba(236,72,153,0.3)]"
                        >
                            <motion.div animate={{ rotate: swapDeg }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}>
                                <ArrowLeftRight size={14} />
                            </motion.div>
                        </motion.button>
                    </div>
                </div>

                <StatusLine msg={status.msg} cls={status.cls} />
            </div>
        </motion.div>
    )
}
