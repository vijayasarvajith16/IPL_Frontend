import { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import Layout from './components/Layout'
import { TranslationProvider } from './contexts/TranslationContext'
import { ThemeProvider } from './contexts/ThemeContext'
// ── Lazy-loaded pages (code-split per route) ────────────────────────────────
// Each page's JS is only downloaded when the user first visits that route.
// This cuts the initial bundle by ~40 %.
const WelcomePage = lazy(() => import('./pages/WelcomePage'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const RealTimeAudioPage = lazy(() => import('./pages/RealTimeAudioPage'))
const WebTranslatorPage = lazy(() => import('./pages/WebTranslatorPage'))
const TextTranslatePage = lazy(() => import('./pages/TextTranslatePage'))
const TextToSpeechPage = lazy(() => import('./pages/TextToSpeechPage'))
const ConversationPage = lazy(() => import('./pages/ConversationPage'))
const DocTranslatePage = lazy(() => import('./pages/DocTranslatePage'))

// ── Suspense fallback shown while a page chunk is downloading ───────────────
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <div className="w-10 h-10 rounded-full border-4 border-violet-500 border-t-transparent animate-spin" />
    </div>
  )
}

function AppRoutes() {
  const navigate = useNavigate()

  useEffect(() => {
    const visited = sessionStorage.getItem('bhashini_visited')
    if (!visited) navigate('/welcome')
  }, [])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="real-time-audio" element={<RealTimeAudioPage />} />
          <Route path="web-translator" element={<WebTranslatorPage />} />
          <Route path="text-translate" element={<TextTranslatePage />} />
          <Route path="tts" element={<TextToSpeechPage />} />
          <Route path="conversation" element={<ConversationPage />} />
          <Route path="doc-translate" element={<DocTranslatePage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <TranslationProvider>
          <AppRoutes />
        </TranslationProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

