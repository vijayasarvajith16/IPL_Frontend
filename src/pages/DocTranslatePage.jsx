import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Files, Languages, Loader2, ArrowLeftRight, Download, Copy, UploadCloud, FileDown, AlertTriangle, X } from 'lucide-react'
import { StatusLine } from '../components/Shared'
import { fadeUp } from '../motionVariants'
import { useTranslation } from '../contexts/TranslationContext'

/* ── Matches the exact cardGlass used in all other feature pages ── */
const cardGlass = `bg-[#110f1e]/80 backdrop-blur-md border border-[#2d2455]
                   rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]`

/* ── Source supports Auto-Detect; target is 22 official langs only ── */
const SRC_LANGS = [
    'Auto Detect', 'English', 'Assamese', 'Bengali', 'Bodo', 'Dogri', 'Gujarati',
    'Hindi', 'Kannada', 'Kashmiri', 'Konkani', 'Maithili', 'Malayalam', 'Manipuri',
    'Marathi', 'Nepali', 'Odia', 'Punjabi', 'Sanskrit', 'Santali', 'Sindhi',
    'Tamil', 'Telugu', 'Urdu',
]
const TGT_LANGS = SRC_LANGS.filter(l => l !== 'Auto Detect')

/* ── Reuse the same select styling as Shared.jsx ── */
function DocLangSelect({ id, label, value, onChange, options }) {
    return (
        <div className="flex-1">
            {label && (
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5" htmlFor={id}>
                    {label}
                </label>
            )}
            <div className="relative">
                <select
                    id={id}
                    className="w-full px-4 py-2.5 pr-9 rounded-xl border border-[#2d2455] bg-[#1a1730]
                     text-slate-100 font-[Poppins] text-sm outline-none transition-all duration-200
                     focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 mb-4
                     cursor-pointer appearance-none hover:border-blue-500/50"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                >
                    {options.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <svg className="absolute right-3 top-[13px] text-slate-400 pointer-events-none" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
            </div>
        </div>
    )
}

export default function DocTranslatePage() {
    const { t } = useTranslation()

    const [file, setFile] = useState(null)
    const [srcLang, setSrcLang] = useState('Auto Detect')
    const [tgtLang, setTgtLang] = useState('Tamil')
    const [status, setStatus] = useState({ msg: '', cls: '' })
    const [txStatus, setTxStatus] = useState('idle')   // idle | uploading | translating | done | error
    const [progress, setProgress] = useState({ pct: 0, translated: 0, total: 0 })
    const [fullText, setFullText] = useState('')
    const [isDragOver, setIsDragOver] = useState(false)
    const [swapDeg, setSwapDeg] = useState(0)
    const [showDlMenu, setShowDlMenu] = useState(false)
    const [copied, setCopied] = useState(false)
    const [warnings, setWarnings] = useState([])   // [{id, message}] from backend
    const wsRef = useRef(null)
    const dlMenuRef = useRef(null)

    const isLoading = txStatus === 'uploading' || txStatus === 'translating'

    /* Close download menu on outside click */
    useEffect(() => {
        const h = e => { if (dlMenuRef.current && !dlMenuRef.current.contains(e.target)) setShowDlMenu(false) }
        document.addEventListener('mousedown', h)
        return () => document.removeEventListener('mousedown', h)
    }, [])

    useEffect(() => () => wsRef.current?.close(), [])

    /* ── Swap languages ── */
    function swapLangs() {
        if (srcLang === 'Auto Detect' || isLoading) return
        setSwapDeg(d => d + 180)
        const tmp = srcLang; setSrcLang(tgtLang); setTgtLang(tmp)
    }

    /* ── Upload + WebSocket translation ── */
    async function startTranslation() {
        if (!file) { setStatus({ msg: t('Please select a file first.'), cls: 'err' }); return }
        if (srcLang !== 'Auto Detect' && srcLang === tgtLang) {
            setStatus({ msg: t('Source and target must be different.'), cls: 'err' }); return
        }

        setTxStatus('uploading')
        setStatus({ msg: '⏳ ' + t('Uploading & extracting text…'), cls: 'busy' })
        setFullText(''); setProgress({ pct: 0, translated: 0, total: 0 })

        const fd = new FormData()
        fd.append('file', file)
        fd.append('source_language', srcLang)
        fd.append('target_language', tgtLang)

        try {
            const res = await fetch('/api/v1/doc-translate/upload', { method: 'POST', body: fd })
            if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.detail || `Upload failed (${res.status})`) }
            const data = await res.json()

            setTxStatus('translating')
            setStatus({ msg: `⏳ ${data.source_language} → ${data.target_language} • ${data.unique_segments} unique segments`, cls: 'busy' })

            const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
            wsRef.current = new WebSocket(`${proto}//${window.location.host}/ws/doc-translate/${data.session_id}`)

            let accumulated = ''
            wsRef.current.onmessage = e => {
                let msg; try { msg = JSON.parse(e.data) } catch { return }
                if (msg.type === 'chunk') {
                    accumulated += (accumulated ? '\n' : '') + msg.text
                    setFullText(accumulated)
                    if (msg.pct !== undefined) setProgress({ pct: msg.pct, translated: msg.translated, total: msg.total })
                } else if (msg.type === 'progress') {
                    setProgress({ pct: msg.pct, translated: msg.translated, total: msg.total })
                } else if (msg.type === 'done') {
                    setFullText(msg.full_text || accumulated)
                    setTxStatus('done')
                    setStatus({ msg: `✅ ${t('Translation complete')}! ${msg.elapsed_ms}ms (${msg.cache_hits} cache hits).`, cls: 'ok' })
                    setProgress(p => ({ ...p, pct: 100 }))
                    wsRef.current?.close()
                } else if (msg.type === 'warning') {
                    // A batch of sentences failed — show dismissible amber toast
                    const id = Date.now()
                    setWarnings(prev => [...prev, { id, message: msg.message }])
                } else if (msg.type === 'error') {
                    setTxStatus('error')
                    setStatus({ msg: '❌ ' + msg.message, cls: 'err' })
                }
            }
            wsRef.current.onerror = () => {
                setTxStatus('error')
                setStatus({ msg: '❌ ' + t('WebSocket error. Is the backend running?'), cls: 'err' })
            }
        } catch (err) {
            setTxStatus('error')
            setStatus({ msg: '❌ ' + err.message, cls: 'err' })
        }
    }

    /* ── Download helpers ── */
    const baseName = () => (file?.name || 'document').replace(/\.[^/.]+$/, '')
    const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const escXml = s => escHtml(s).replace(/"/g, '&quot;').replace(/'/g, '&apos;')

    const download = (blob, fname) => {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a'); a.href = url; a.download = fname
        document.body.appendChild(a); a.click()
        document.body.removeChild(a); URL.revokeObjectURL(url)
        setShowDlMenu(false)
    }

    const dlTxt = () => download(new Blob([fullText], { type: 'text/plain;charset=utf-8' }), `translated_${baseName()}.txt`)
    const dlPdf = () => {
        const w = window.open('', '_blank')
        w.document.write(`<!DOCTYPE html><html><head><style>body{font-family:sans-serif;max-width:750px;margin:40px auto;line-height:1.8;white-space:pre-wrap;}</style></head><body>${escHtml(fullText)}</body></html>`)
        w.document.close(); setTimeout(() => { w.print(); w.close() }, 400)
        setShowDlMenu(false)
    }
    const dlDocx = () => {
        const paras = fullText.split('\n').map(l => `<w:p><w:r><w:t xml:space="preserve">${escXml(l)}</w:t></w:r></w:p>`).join('')
        download(new Blob([`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paras}</w:body></w:document>`], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), `translated_${baseName()}.docx`)
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(fullText).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800) })
    }

    const dlActions = [
        { fmt: 'TXT', act: dlTxt, icon: '📄', hint: 'Plain text' },
        { fmt: 'PDF', act: dlPdf, icon: '📕', hint: 'Print dialog' },
        { fmt: 'DOCX', act: dlDocx, icon: '📘', hint: 'Word document' },
    ]

    return (
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="max-w-2xl mx-auto">
            <div className={`${cardGlass} p-7`}>

                {/* ── Header ── */}
                <div className="flex items-center gap-3 mb-6">
                    <motion.div
                        className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg"
                        whileHover={{ scale: 1.12, rotate: 8 }}
                        whileTap={{ scale: 0.9 }}
                        style={{ boxShadow: '0 4px 20px rgba(79,70,229,0.45)' }}
                    >
                        <Files size={20} className="text-white" />
                    </motion.div>
                    <div>
                        <h2 className="text-lg font-bold text-white">{t('Document Translation')}</h2>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full text-white bg-gradient-to-r from-blue-500 to-indigo-600">
                            PDF · DOCX · TXT
                        </span>
                    </div>
                </div>

                {/* ── Drop Zone ── */}
                <label
                    onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={e => { e.preventDefault(); setIsDragOver(false); if (e.dataTransfer.files?.length) setFile(e.dataTransfer.files[0]) }}
                    className={`flex flex-col items-center justify-center p-8 mb-5 border-2 border-dashed rounded-2xl cursor-pointer
                    relative overflow-hidden group transition-all duration-300
                    ${isDragOver
                            ? 'border-blue-500 bg-blue-500/10 scale-[1.02]'
                            : 'border-[#2d2455] bg-[#0d1126]/50 hover:border-blue-500/50 hover:bg-[#0d1126]/80 hover:scale-[1.01]'
                        }`}
                >
                    <input type="file" className="hidden" accept=".txt,.pdf,.docx" onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f) }} />

                    {/* Glow overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-indigo-500/0 group-hover:from-blue-500/5 group-hover:to-indigo-500/5 transition-all duration-500 pointer-events-none rounded-2xl" />

                    <motion.div
                        animate={isDragOver ? { scale: 1.15, y: -4 } : { scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 300 }}
                    >
                        <UploadCloud size={38} className={`mb-3 transition-colors duration-300 ${file ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-400'}`} />
                    </motion.div>

                    <p className="font-semibold text-slate-200 text-sm text-center mb-1">
                        {file
                            ? <><span className="text-blue-300 font-bold">📄 {file.name}</span> <span className="text-slate-500">({(file.size / 1024).toFixed(1)} KB)</span></>
                            : <>{t('Click or drag a')} <span className="text-blue-400 font-bold">PDF, DOCX</span> {t('or')} <span className="text-blue-400 font-bold">TXT</span> {t('file here')}</>
                        }
                    </p>
                    <p className="text-xs text-slate-500">{t('Max ~10 MB')}</p>
                </label>

                {/* ── Language Row ── */}
                <div className="flex items-end gap-2 mb-4">
                    <DocLangSelect id="docSrc" label={t('Source Language')} value={srcLang} onChange={setSrcLang} options={SRC_LANGS} />

                    <motion.button
                        onClick={swapLangs}
                        title={srcLang === 'Auto Detect' ? t('Cannot swap Auto Detect') : t('Swap languages')}
                        whileHover={srcLang !== 'Auto Detect' && !isLoading ? { scale: 1.1 } : {}}
                        whileTap={srcLang !== 'Auto Detect' && !isLoading ? { scale: 0.88 } : {}}
                        disabled={srcLang === 'Auto Detect' || isLoading}
                        className={`mb-4 w-10 h-10 flex items-center justify-center rounded-xl shrink-0
                        border transition-colors duration-200
                        ${srcLang === 'Auto Detect' || isLoading
                                ? 'border-[#2d2455] bg-[#1a1730] text-slate-600 cursor-not-allowed'
                                : 'border-[#2d2455] bg-[#1a1730] text-blue-400 cursor-pointer hover:border-blue-500 hover:bg-blue-500/10 hover:text-blue-300'
                            }`}
                    >
                        <motion.div
                            animate={{ rotate: swapDeg }}
                            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                        >
                            <ArrowLeftRight size={16} />
                        </motion.div>
                    </motion.button>

                    <DocLangSelect id="docTgt" label={t('Target Language')} value={tgtLang} onChange={setTgtLang} options={TGT_LANGS} />
                </div>

                {/* ── Translate Button ── */}
                <motion.button
                    onClick={startTranslation}
                    disabled={isLoading}
                    whileHover={!isLoading ? { scale: 1.02, y: -2, boxShadow: '0 8px 30px rgba(79,70,229,0.55)' } : {}}
                    whileTap={!isLoading ? { scale: 0.97 } : {}}
                    className="w-full justify-center inline-flex items-center gap-2 px-5 py-3 rounded-xl
                     font-semibold text-sm text-white bg-gradient-to-r from-blue-500 to-indigo-600
                     shadow-[0_4px_15px_rgba(79,70,229,0.4)]
                     transition-all duration-200 cursor-pointer border-none
                     disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading
                        ? <><motion.div animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}><Loader2 size={16} /></motion.div> {t('Translating…')}</>
                        : <><Languages size={15} /> {t('Start Translation')}</>
                    }
                </motion.button>

                <StatusLine msg={status.msg} cls={status.cls} />

                {/* ── Warning Toasts (batch failures from backend) ── */}
                <AnimatePresence>
                    {warnings.map(w => (
                        <motion.div
                            key={w.id}
                            initial={{ opacity: 0, y: -6, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="mt-2 flex items-start gap-2 px-3 py-2.5 rounded-xl
                            bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium"
                        >
                            <AlertTriangle size={13} className="shrink-0 mt-0.5 text-amber-400" />
                            <span className="flex-1 leading-relaxed">{w.message}</span>
                            <button
                                onClick={() => setWarnings(prev => prev.filter(x => x.id !== w.id))}
                                className="shrink-0 text-amber-400/60 hover:text-amber-300 transition-colors"
                            >
                                <X size={12} />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {/* ── Progress Bar ── */}
                <AnimatePresence>
                    {(isLoading || txStatus === 'done') && progress.total > 0 && (
                        <motion.div
                            key="progress"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3"
                        >
                            <div className="w-full h-2 bg-[#1a1730] rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                                    animate={{ width: `${progress.pct}%` }}
                                    transition={{ type: 'spring', bounce: 0, duration: 0.6 }}
                                />
                            </div>
                            <div className="flex justify-between mt-1.5 text-xs text-slate-500 tabular-nums">
                                <span className="text-blue-400 font-semibold">{progress.pct}%</span>
                                <span>{progress.translated}/{progress.total} {t('segments')}</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── Output Area ── */}
                <div className="mt-5">
                    <hr className="border-t border-[#2d2455] mb-4" />

                    {/* Output header */}
                    <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest">
                            {t('Translated Output')}
                        </label>
                        <div className="flex items-center gap-2">
                            {/* Copy button */}
                            <motion.button
                                onClick={handleCopy}
                                disabled={!fullText}
                                whileHover={fullText ? { scale: 1.05 } : {}}
                                whileTap={fullText ? { scale: 0.95 } : {}}
                                className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all duration-200
                                ${!fullText
                                        ? 'border-[#2d2455] text-slate-600 cursor-not-allowed'
                                        : copied
                                            ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10'
                                            : 'border-[#2d2455] text-slate-400 hover:border-blue-500/50 hover:text-blue-300 bg-[#1a1730]'
                                    }`}
                            >
                                <Copy size={12} />{copied ? t('Copied!') : t('Copy')}
                            </motion.button>

                            {/* Download dropdown */}
                            <div className="relative" ref={dlMenuRef}>
                                <motion.button
                                    onClick={() => fullText && setShowDlMenu(v => !v)}
                                    disabled={!fullText}
                                    whileHover={fullText ? { scale: 1.05 } : {}}
                                    whileTap={fullText ? { scale: 0.95 } : {}}
                                    className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all duration-200
                                    ${!fullText
                                            ? 'border-[#2d2455] text-slate-600 cursor-not-allowed'
                                            : 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 hover:border-emerald-400/70 cursor-pointer shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                                        }`}
                                >
                                    <FileDown size={12} /> {t('Download')}
                                </motion.button>

                                <AnimatePresence>
                                    {showDlMenu && fullText && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -6, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -6, scale: 0.95 }}
                                            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                            className="absolute right-0 top-full mt-2 w-44 rounded-xl overflow-hidden z-50
                                            bg-[#110f1e] border border-[#2d2455] shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
                                        >
                                            {dlActions.map(({ fmt, act, icon, hint }) => (
                                                <motion.button
                                                    key={fmt}
                                                    onClick={act}
                                                    whileHover={{ x: 3, backgroundColor: 'rgba(79,70,229,0.1)' }}
                                                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-slate-200 hover:text-white transition-colors duration-150 text-left"
                                                >
                                                    <span className="text-base">{icon}</span>
                                                    <div>
                                                        <div className="font-bold text-blue-400 text-xs">{fmt}</div>
                                                        <div className="text-[10px] text-slate-500">{hint}</div>
                                                    </div>
                                                    <Download size={11} className="ml-auto text-slate-500 shrink-0" />
                                                </motion.button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    {/* Output box — matches TextTranslatePage style */}
                    <AnimatePresence mode="wait">
                        {fullText ? (
                            <motion.div
                                key="output"
                                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.35 }}
                            >
                                <textarea
                                    className="w-full min-h-[140px] max-h-[380px] p-4 rounded-xl border border-blue-500/30 bg-blue-500/5
                                    text-sm leading-relaxed text-slate-100 resize-y outline-none
                                    focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                                    shadow-[0_0_20px_rgba(79,70,229,0.08)] font-[Poppins]"
                                    value={fullText}
                                    onChange={e => setFullText(e.target.value)}
                                    readOnly={isLoading}
                                />
                                <p className="text-[10px] text-slate-500 mt-1 text-right tabular-nums">
                                    {fullText.split('\n').filter(Boolean).length} {t('paragraphs')} · {fullText.length} {t('chars')}
                                </p>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="placeholder"
                                className="w-full min-h-[80px] p-4 rounded-xl border border-[#2d2455] bg-[#1a1730]
                                text-sm leading-relaxed text-slate-600 italic"
                            >
                                {isLoading ? t('Translation streaming in…') : t('Translated text will appear here…')}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    )
}
