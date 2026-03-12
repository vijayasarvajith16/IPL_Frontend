/**
 * UITranslationSelector.jsx
 * ─────────────────────────
 * Compact language dropdown for the top navigation bar.
 * Uses TranslationContext — no props required.
 */

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Languages, ChevronDown, Check } from 'lucide-react'
import { useTranslation } from '../contexts/TranslationContext'
import { INDIAN_LANGUAGES } from '../services/bhashiniTranslation'

export default function UITranslationSelector() {
    const { lang, setLang, isTranslating } = useTranslation()
    const [open, setOpen] = useState(false)
    const ref = useRef(null)

    const current = INDIAN_LANGUAGES.find(l => l.code === lang) || INDIAN_LANGUAGES[0]

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClick(e) {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [])

    return (
        <div ref={ref} className="relative select-none">
            {/* ── Trigger button ── */}
            <motion.button
                onClick={() => setOpen(o => !o)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                title="Change UI language"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl
                           border border-[#2d2455] bg-[#1a1730]
                           text-slate-300 hover:border-violet-500 hover:text-white
                           hover:bg-[#221e3a] transition-all duration-200
                           text-sm font-semibold cursor-pointer"
            >
                {/* Spinning indicator while translations are loading */}
                {isTranslating ? (
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
                    >
                        <Languages size={14} className="text-violet-400" />
                    </motion.div>
                ) : (
                    <Languages size={14} className="text-violet-400" />
                )}
                <span className="max-w-[80px] truncate">{current.label}</span>
                <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown size={12} className="opacity-60" />
                </motion.div>
            </motion.button>

            {/* ── Dropdown ── */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-52 max-h-72 overflow-y-auto
                                   rounded-2xl border border-[#2d2455] bg-[#110f1e]/95
                                   backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.6)]
                                   z-[9999] py-1.5"
                        style={{ scrollbarWidth: 'thin' }}
                    >
                        {INDIAN_LANGUAGES.map(({ code, label }) => {
                            const isSelected = code === lang
                            return (
                                <motion.button
                                    key={code}
                                    onClick={() => { setLang(code); setOpen(false) }}
                                    whileHover={{ x: 3 }}
                                    className={`w-full flex items-center justify-between px-4 py-2
                                               text-sm font-medium text-left transition-colors duration-150 cursor-pointer
                                               ${isSelected
                                            ? 'text-violet-300 bg-violet-600/15'
                                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                                        }`}
                                >
                                    <span>{label}</span>
                                    {isSelected && <Check size={13} className="text-violet-400 shrink-0" />}
                                </motion.button>
                            )
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
