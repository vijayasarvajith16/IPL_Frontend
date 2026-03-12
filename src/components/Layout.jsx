import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    LayoutDashboard, Mic, Globe, FileText, Volume2, MessagesSquare,
    Sun, Moon, Zap, Files
} from 'lucide-react'
import { sidebarSlide, pageFade } from '../motionVariants'
import { useTranslation } from '../contexts/TranslationContext'
import { useTheme } from '../contexts/ThemeContext'
import UITranslationSelector from './UITranslationSelector'



export default function Layout() {
    const location = useLocation()
    const { t } = useTranslation()
    const { isLight, toggleTheme } = useTheme()

    const pageTitles = {
        '/': t('Dashboard'),
        '/real-time-audio': t('Real-Time Audio'),
        '/web-translator': t('Web Translator'),
        '/text-translate': t('Text Translate'),
        '/tts': t('Text to Speech'),
        '/conversation': t('Conversation Mode'),
        '/doc-translate': t('Document Translation'),
    }

    const navItems = [
        { to: '/', icon: LayoutDashboard, label: t('Dashboard') },
        { to: '/real-time-audio', icon: Mic, label: t('Real-Time Audio') },
        { to: '/web-translator', icon: Globe, label: t('Web Translator') },
        { to: '/text-translate', icon: FileText, label: t('Text Translate') },
        { to: '/tts', icon: Volume2, label: t('Text to Speech') },
        { to: '/conversation', icon: MessagesSquare, label: t('Conversation') },
        { to: '/doc-translate', icon: Files, label: t('Doc Translate') },
    ]

    const title = pageTitles[location.pathname] || 'Bhashini'

    const sidebarBg = isLight ? 'bg-white/90 border-purple-200 backdrop-blur-md' : 'bg-[#110f1e]/90 border-[#2d2455] backdrop-blur-md'
    const topbarBg = isLight ? 'bg-white/80 border-purple-200 backdrop-blur-lg' : 'bg-[#110f1e]/80 border-[#2d2455] backdrop-blur-lg'
    const bodyBg = isLight ? 'bg-[#f0eeff]' : 'bg-[#07050f]'
    const textPrimary = isLight ? 'text-slate-800' : 'text-slate-100'
    const navBase = isLight
        ? 'text-slate-500 hover:bg-purple-50 hover:text-slate-900 border-transparent'
        : 'text-slate-400 hover:bg-white/5 hover:text-white hover:border-white/10 border-transparent'
    const themeBtnCls = isLight
        ? 'border border-purple-300 bg-purple-50 text-slate-700 hover:border-violet-600 hover:bg-purple-100'
        : 'border border-[#2d2455] bg-[#1a1730] text-slate-300 hover:border-violet-500 hover:text-white hover:bg-[#221e3a]'

    return (
        <div className={`flex min-h-screen ${bodyBg}`}>

            {/* ── Sidebar ─────────────────────────────── */}
            <motion.aside
                variants={sidebarSlide}
                initial="initial"
                animate="animate"
                className={`fixed top-0 left-0 bottom-0 z-50 w-[230px] flex flex-col py-5 border-r ${sidebarBg} transition-colors duration-300`}
            >
                {/* Logo */}
                <div className={`flex items-center gap-3 px-5 pb-5 mb-1 border-b ${isLight ? 'border-purple-200' : 'border-[#2d2455]'}`}>
                    <motion.div
                        className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-purple-500 flex items-center justify-center shrink-0"
                        style={{ boxShadow: '0 4px 20px rgba(127,19,236,0.5)' }}
                        whileHover={{ scale: 1.12, rotate: 8 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    >
                        <Zap size={18} className="text-white" />
                    </motion.div>
                    <motion.span
                        className="text-lg font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent tracking-tight"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        Bhashini
                    </motion.span>
                </div>

                {/* Nav */}
                <nav className="flex-1 flex flex-col gap-1 px-3 mt-3 overflow-y-auto">
                    {navItems.map(({ to, icon: Icon, label }, i) => (
                        <motion.div
                            key={to}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 + i * 0.06, ease: 'easeOut' }}
                        >
                            <NavLink
                                to={to}
                                end={to === '/'}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold no-underline
                   border transition-all duration-200 group
                   ${isActive
                                        ? 'text-white bg-gradient-to-r from-violet-600 to-purple-500 border-violet-500 shadow-[0_4px_18px_rgba(127,19,236,0.45)]'
                                        : navBase}`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <motion.div
                                            animate={isActive ? { scale: 1.15, rotate: [0, -8, 8, 0] } : { scale: 1 }}
                                            transition={{ duration: 0.35 }}
                                        >
                                            <Icon size={17} className="shrink-0" />
                                        </motion.div>
                                        <span>{label}</span>
                                    </>
                                )}
                            </NavLink>
                        </motion.div>
                    ))}
                </nav>

                {/* Theme toggle */}
                <div className={`px-3 pt-4 mt-2 border-t ${isLight ? 'border-purple-200' : 'border-[#2d2455]'}`}>
                    <motion.button
                        onClick={toggleTheme}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.95 }}
                        className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl
                        font-semibold text-sm transition-all duration-200 cursor-pointer ${themeBtnCls}`}
                    >
                        <motion.span
                            key={isLight ? 'light' : 'dark'}
                            initial={{ rotate: -90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            transition={{ duration: 0.25 }}
                            className="flex items-center gap-2"
                        >
                            {isLight ? <><Moon size={15} />{t('Dark Mode')}</> : <><Sun size={15} />{t('Light Mode')}</>}
                        </motion.span>
                    </motion.button>
                </div>
            </motion.aside>

            {/* ── Main content ─────────────────────────── */}
            <div className="ml-[230px] flex-1 flex flex-col min-h-screen">
                {/* Topbar */}
                <motion.div
                    initial={{ y: -60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className={`h-[60px] flex items-center justify-between px-8 sticky top-0 z-40 border-b transition-colors duration-300 ${topbarBg}`}
                >
                    <motion.h1
                        key={title}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25 }}
                        className={`text-base font-bold ${textPrimary}`}
                    >
                        {title}
                    </motion.h1>
                    <div className="flex items-center gap-3">
                        <UITranslationSelector />
                        <motion.span
                            whileHover={{ scale: 1.05 }}
                            className="inline-block text-[10px] font-bold px-3 py-1 rounded-full bg-gradient-to-r from-violet-600 to-purple-500 text-white tracking-wider cursor-default"
                        >
                            BHASHINI · AI TRANSLATION
                        </motion.span>
                    </div>
                </motion.div>

                {/* Page body with AnimatePresence transition */}
                <div className="p-8 flex-1">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            variants={pageFade}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}
