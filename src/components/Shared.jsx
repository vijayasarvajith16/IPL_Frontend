import { ChevronDown } from 'lucide-react'

/* All 22 official Indian languages (8th Schedule of Constitution) */
const LANGUAGES = [
    'Assamese', 'Bengali', 'Bodo', 'Dogri', 'Gujarati',
    'Hindi', 'Kannada', 'Kashmiri', 'Konkani', 'Maithili',
    'Malayalam', 'Manipuri', 'Marathi', 'Nepali', 'Odia',
    'Punjabi', 'Sanskrit', 'Santali', 'Sindhi', 'Tamil',
    'Telugu', 'Urdu',
]
const LANGUAGES_WITH_ENGLISH = ['English', ...LANGUAGES]

export function LanguageSelect({ id, value, onChange, withEnglish = false, label, className = '' }) {
    const opts = withEnglish ? LANGUAGES_WITH_ENGLISH : LANGUAGES
    return (
        <div className={className}>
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
                     focus:border-violet-500 focus:ring-2 focus:ring-violet-500/30 mb-4
                     cursor-pointer appearance-none"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                >
                    {opts.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <ChevronDown size={15} className="absolute right-3 top-[14px] text-slate-400 pointer-events-none" />
            </div>
        </div>
    )
}


export function StatusLine({ msg, cls }) {
    const colorMap = {
        ok: 'text-emerald-400',
        err: 'text-red-400',
        busy: 'text-amber-400',
        '': 'text-slate-500',
    }
    if (!msg) return <div className="mt-2 h-5" />
    return <p className={`text-sm mt-2 font-medium ${colorMap[cls] || 'text-slate-500'}`}>{msg}</p>
}
