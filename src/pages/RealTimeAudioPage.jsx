import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, Play, Loader2, ChevronRight } from 'lucide-react'
import { LanguageSelect, StatusLine } from '../components/Shared'
import { fadeUp } from '../motionVariants'

const WS_BASE = 'ws://localhost:8000/api/v1'

const cardGlass = `bg-[#110f1e]/80 backdrop-blur-md border border-[#2d2455]
                   rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]`

/* Ripple ring for mic pulse */
function MicRipple() {
    return (
        <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {[0, 0.3, 0.6].map(delay => (
                <motion.span
                    key={delay}
                    className="absolute rounded-full border border-violet-500/60"
                    style={{ width: '100%', height: '100%' }}
                    animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, delay, ease: 'easeOut' }}
                />
            ))}
        </span>
    )
}

/* Audio waveform (shown while loading) */
function LoadingWave() {
    return (
        <div className="flex items-end gap-0.5 h-5 ml-2">
            {[0, 0.1, 0.2, 0.15, 0.05].map((d, i) => (
                <motion.div
                    key={i}
                    className="w-0.5 rounded-full bg-violet-400"
                    style={{ height: 8 }}
                    animate={{ scaleY: [1, 3, 0.8, 2, 1] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: d, ease: 'easeInOut' }}
                />
            ))}
        </div>
    )
}

export default function RealTimeAudioPage() {
    const [lang, setLang] = useState('Hindi')
    const [status, setStatus] = useState({ msg: '', cls: '' })
    const [translated, setTranslated] = useState('')
    const [loading, setLoading] = useState(false)

    const wsRef = useRef(null); const acRef = useRef(null); const queueRef = useRef([])
    const nextRef = useRef(0); const startedRef = useRef(false); const srRef = useRef(24000)
    const fileRef = useRef(null)

    const s = (msg, cls = '') => setStatus({ msg, cls })

    function ensureAC() {
        if (!acRef.current) acRef.current = new (window.AudioContext || window.webkitAudioContext)()
        else if (acRef.current.state === 'suspended') acRef.current.resume()
    }

    function processQueue() {
        if (!acRef.current) return
        while (queueRef.current.length > 0) {
            const buf = queueRef.current.shift()
            const src = acRef.current.createBufferSource()
            src.buffer = buf; src.connect(acRef.current.destination)
            if (!startedRef.current) { nextRef.current = acRef.current.currentTime + 0.2; startedRef.current = true }
            src.start(nextRef.current); nextRef.current += buf.duration
        }
    }

    async function handleAudioBlob(blob) {
        ensureAC()
        const ab = await blob.arrayBuffer()
        const i16 = new Int16Array(ab); const f32 = new Float32Array(i16.length)
        for (let i = 0; i < i16.length; i++) f32[i] = i16[i] / 32768
        const buf = acRef.current.createBuffer(1, f32.length, srRef.current)
        buf.getChannelData(0).set(f32); queueRef.current.push(buf); processQueue()
    }

    function closeWS() {
        if (wsRef.current?.readyState === WebSocket.OPEN) wsRef.current.close()
        wsRef.current = null; setLoading(false)
    }

    function startStreaming() {
        const file = fileRef.current?.files?.[0]
        if (!file) { s('Please select a .wav file first.', 'err'); return }
        setTranslated(''); queueRef.current = []; nextRef.current = 0; startedRef.current = false
        if (wsRef.current?.readyState === WebSocket.OPEN) wsRef.current.close()
        setLoading(true); s('Connecting…', 'busy'); ensureAC()
        wsRef.current = new WebSocket(`${WS_BASE}/ws/translate-stream`)
        wsRef.current.binaryType = 'blob'
        wsRef.current.onopen = () => {
            s('Sending audio…', 'busy')
            wsRef.current.send(JSON.stringify({ target_language: lang }))
            const reader = new FileReader()
            reader.onload = e => wsRef.current.send(e.target.result)
            reader.onerror = () => { s('File read error.', 'err'); closeWS() }
            reader.readAsArrayBuffer(file)
        }
        wsRef.current.onmessage = async ev => {
            try {
                if (typeof ev.data === 'string') {
                    const msg = JSON.parse(ev.data)
                    if (msg.type === 'text') setTranslated(t => t ? t + '\n' + msg.text : msg.text)
                    else if (msg.type === 'sample_rate') srRef.current = msg.sample_rate
                    else if (msg.type === 'error') { s('Error: ' + (msg.message || '?'), 'err'); closeWS() }
                    else if (msg.type === 'end_of_stream') { s('✅ Stream complete.', 'ok'); closeWS() }
                } else {
                    await handleAudioBlob(ev.data instanceof Blob ? ev.data : new Blob([ev.data]))
                    s('Receiving audio chunks…', 'busy')
                }
            } catch (e) { console.error(e) }
        }
        wsRef.current.onerror = () => s('WebSocket error — check console.', 'err')
        wsRef.current.onclose = () => { setLoading(false) }
    }

    return (
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="max-w-2xl mx-auto">
            <div className={`${cardGlass} p-7`}>
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <motion.div
                        className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-500 flex items-center justify-center shadow-lg relative"
                        whileHover={{ scale: 1.12, rotate: 8 }}
                        whileTap={{ scale: 0.9 }}
                        style={{ boxShadow: '0 4px 20px rgba(127,19,236,0.5)' }}
                    >
                        <Mic size={20} className="text-white" />
                    </motion.div>
                    <div>
                        <h2 className="text-lg font-bold text-white">Real-Time Audio Translation</h2>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full text-white bg-gradient-to-r from-violet-600 to-purple-500">WEBSOCKET</span>
                    </div>
                </div>

                {/* File input */}
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Audio file (.wav)</label>
                <motion.label
                    whileHover={{ scale: 1.01, borderColor: 'rgba(139,92,246,0.7)' }}
                    className="flex items-center gap-3 mb-4 px-4 py-3 rounded-xl border border-dashed
                     border-[#2d2455] bg-[#1a1730] cursor-pointer
                     hover:bg-[#221e3a] transition-all duration-200 group"
                >
                    <motion.div
                        className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center"
                        whileHover={{ scale: 1.15 }}
                    >
                        <Mic size={16} className="text-violet-400" />
                    </motion.div>
                    <span className="text-sm text-slate-400 group-hover:text-slate-200 transition-colors">Click to select WAV file</span>
                    <input type="file" accept=".wav,audio/wav" ref={fileRef} className="hidden" />
                </motion.label>

                <LanguageSelect id="wsLang" label="Target Language" value={lang} onChange={setLang} />

                {/* Translate button with mic ripple */}
                <motion.button
                    onClick={startStreaming}
                    disabled={loading}
                    whileHover={!loading ? { scale: 1.02, y: -2, boxShadow: '0 8px 30px rgba(127,19,236,0.55)' } : {}}
                    whileTap={!loading ? { scale: 0.97 } : {}}
                    className="relative w-full justify-center inline-flex items-center gap-2 px-5 py-3 rounded-xl
                     font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-500
                     shadow-[0_4px_15px_rgba(127,19,236,0.4)]
                     transition-all duration-200 cursor-pointer border-none
                     disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                >
                    {loading && <MicRipple />}
                    {loading
                        ? <><motion.div animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}><Loader2 size={16} /></motion.div> Processing…<LoadingWave /></>
                        : <><Play size={15} /> Translate &amp; Play</>}
                </motion.button>

                <StatusLine msg={status.msg} cls={status.cls} />

                <hr className="border-t border-[#2d2455] my-4" />

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">
                    <ChevronRight size={13} className="text-violet-400" /> Translated text
                </label>
                <AnimatePresence mode="wait">
                    {translated ? (
                        <motion.div
                            key="output"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.35 }}
                            className="w-full min-h-[80px] p-4 rounded-xl border border-violet-500/30 bg-violet-500/5
                          text-sm leading-relaxed whitespace-pre-wrap text-slate-100"
                        >
                            {translated}
                        </motion.div>
                    ) : (
                        <div className="w-full min-h-[80px] p-4 rounded-xl border border-[#2d2455] bg-[#1a1730] text-slate-600 text-sm italic">
                            Translation will appear here…
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    )
}
