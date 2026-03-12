import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import Layout from './components/Layout'
import WelcomePage from './pages/WelcomePage'
import Dashboard from './pages/Dashboard'
import RealTimeAudioPage from './pages/RealTimeAudioPage'
import WebTranslatorPage from './pages/WebTranslatorPage'
import TextTranslatePage from './pages/TextTranslatePage'
import TextToSpeechPage from './pages/TextToSpeechPage'
import ConversationPage from './pages/ConversationPage'

function AppRoutes() {
  const [theme, setTheme] = useState('dark')
  const navigate = useNavigate()

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
  }, [theme])

  useEffect(() => {
    const visited = sessionStorage.getItem('bhashini_visited')
    if (!visited) navigate('/welcome')
  }, [])

  return (
    <Routes>
      <Route path="/welcome" element={<WelcomePage />} />
      <Route path="/" element={<Layout theme={theme} toggleTheme={toggleTheme} />}>
        <Route index element={<Dashboard />} />
        <Route path="real-time-audio" element={<RealTimeAudioPage />} />
        <Route path="web-translator" element={<WebTranslatorPage />} />
        <Route path="text-translate" element={<TextTranslatePage />} />
        <Route path="tts" element={<TextToSpeechPage />} />
        <Route path="conversation" element={<ConversationPage />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
