import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Zap } from 'lucide-react'

/* 22 official Indian languages with their scripts */
const LANG_SCRIPTS = [
    { name: 'Hindi', script: 'नमस्ते', color: '#f97316' },
    { name: 'Tamil', script: 'வணக்கம்', color: '#06b6d4' },
    { name: 'Telugu', script: 'నమస్తే', color: '#8b5cf6' },
    { name: 'Bengali', script: 'নমস্কার', color: '#ec4899' },
    { name: 'Malayalam', script: 'നമസ്കാരം', color: '#10b981' },
    { name: 'Punjabi', script: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', color: '#f59e0b' },
    { name: 'Kannada', script: 'ನಮಸ್ಕಾರ', color: '#a78bfa' },
    { name: 'Gujarati', script: 'નમસ્તે', color: '#34d399' },
    { name: 'Marathi', script: 'नमस्कार', color: '#fb7185' },
    { name: 'Odia', script: 'ନମସ୍କାର', color: '#38bdf8' },
    { name: 'Assamese', script: 'নমস্কাৰ', color: '#c084fc' },
    { name: 'Urdu', script: 'آداب', color: '#fbbf24' },
    { name: 'Sanskrit', script: 'नमस्ते', color: '#4ade80' },
    { name: 'Maithili', script: 'प्रणाम', color: '#f472b6' },
    { name: 'Konkani', script: 'देव बरो करूं', color: '#60a5fa' },
    { name: 'Sindhi', script: 'जय जिंद', color: '#a3e635' },
]

/* Floating particle component */
function FloatingWord({ word, color, x, y, delay, duration, size }) {
    return (
        <div
            className="absolute font-bold select-none pointer-events-none"
            style={{
                left: `${x}%`,
                top: `${y}%`,
                color,
                fontSize: size,
                opacity: 0,
                animation: `floatUp ${duration}s ease-in-out ${delay}s infinite`,
                textShadow: `0 0 20px ${color}66`,
            }}
        >
            {word}
        </div>
    )
}

export default function WelcomePage() {
    const navigate = useNavigate()
    const [countdown, setCountdown] = useState(5)
    const [animIn, setAnimIn] = useState(false)

    useEffect(() => {
        setTimeout(() => setAnimIn(true), 100)
        let active = true  // mount guard — prevents setState after unmount
        const interval = setInterval(() => {
            setCountdown(c => {
                if (c <= 1) {
                    clearInterval(interval)
                    if (active) {
                        sessionStorage.setItem('bhashini_visited', '1')
                        navigate('/')
                    }
                    return 0
                }
                return c - 1
            })
        }, 1000)
        return () => { active = false; clearInterval(interval) }
    }, [navigate])

    function enter() {
        sessionStorage.setItem('bhashini_visited', '1')
        navigate('/')
    }

    return (
        <div className="relative min-h-screen bg-[#07050f] overflow-hidden flex items-center justify-center">

            {/* ── Animated floating language scripts ── */}
            <style>{`
        @keyframes floatUp {
          0%   { opacity: 0; transform: translateY(40px) scale(0.8); }
          20%  { opacity: 0.7; }
          80%  { opacity: 0.4; }
          100% { opacity: 0; transform: translateY(-120px) scale(1.1); }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 30px rgba(127,19,236,0.4), 0 0 60px rgba(127,19,236,0.2); }
          50%       { box-shadow: 0 0 50px rgba(127,19,236,0.7), 0 0 100px rgba(127,19,236,0.3); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes borderSpin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes countdownShrink {
          from { stroke-dashoffset: 0; }
          to   { stroke-dashoffset: 157; }
        }
      `}</style>

            {/* Floating words — scattered positions */}
            {LANG_SCRIPTS.map((l, i) => (
                <FloatingWord
                    key={l.name}
                    word={l.script}
                    color={l.color}
                    x={Math.random() * 90 + 5}
                    y={Math.random() * 80 + 10}
                    delay={i * 0.7}
                    duration={4 + (i % 3)}
                    size={`${1 + (i % 3) * 0.4}rem`}
                />
            ))}

            {/* Radial glow background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                        w-[600px] h-[600px] rounded-full opacity-10"
                    style={{ background: 'radial-gradient(circle, #7f13ec 0%, transparent 70%)' }} />
            </div>

            {/* ── Central Card ── */}
            <div
                className="relative z-10 flex flex-col items-center text-center px-8 py-12
                   max-w-lg w-full mx-4"
                style={{
                    opacity: animIn ? 1 : 0,
                    transform: animIn ? 'translateY(0)' : 'translateY(40px)',
                    transition: 'opacity 0.8s ease, transform 0.8s ease',
                }}
            >
                {/* Logo */}
                <div
                    className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600 to-purple-500
                     flex items-center justify-center mb-6"
                    style={{ animation: 'glowPulse 3s ease-in-out infinite' }}
                >
                    <Zap size={36} className="text-white" />
                </div>

                {/* Title */}
                <h1 className="text-5xl font-black tracking-tight mb-2"
                    style={{
                        background: 'linear-gradient(135deg, #c084fc, #7f13ec, #f0abfc)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                    }}>
                    Bhashini
                </h1>
                <p className="text-violet-300 text-lg font-semibold mb-3 tracking-wider">
                    AI · Translation · Dashboard
                </p>
                <p className="text-slate-400 text-sm leading-relaxed mb-8 max-w-sm">
                    Real-time speech translation, web page proxy, text-to-speech, and
                    bidirectional conversation in all <strong className="text-violet-300">22 official Indian languages</strong>.
                </p>

                {/* Language badges marquee */}
                <div className="flex flex-wrap justify-center gap-2 mb-8 max-w-sm">
                    {['हिन्दी', 'தமிழ்', 'తెలుగు', 'বাংলা', 'മലയാളം', 'ਪੰਜਾਬੀ', 'ಕನ್ನಡ', 'ગુજરાતી', 'मराठी', 'ଓଡ଼ିଆ', 'অসমীয়া', 'اردو'].map(s => (
                        <span
                            key={s}
                            className="px-2.5 py-1 text-xs font-bold rounded-full text-white
                         border border-white/20 bg-white/5 backdrop-blur-sm"
                        >
                            {s}
                        </span>
                    ))}
                </div>

                {/* CTA button */}
                <button
                    onClick={enter}
                    className="group flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-white text-base
                     bg-gradient-to-r from-violet-600 to-purple-500 cursor-pointer border-none
                     transition-all duration-300
                     hover:shadow-[0_8px_40px_rgba(127,19,236,0.6)] hover:-translate-y-1 hover:scale-105"
                >
                    Start Translating
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform duration-200" />
                </button>

                {/* Countdown */}
                <p className="text-slate-600 text-xs mt-5 font-medium">
                    Auto-redirecting in <span className="text-violet-400 font-bold">{countdown}s</span>…
                </p>
            </div>
        </div>
    )
}
