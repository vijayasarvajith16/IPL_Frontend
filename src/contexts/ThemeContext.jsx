import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext({ isLight: false, toggleTheme: () => { } })

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState('dark')

    const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

    useEffect(() => {
        document.documentElement.classList.toggle('light', theme === 'light')
    }, [theme])

    return (
        <ThemeContext.Provider value={{ isLight: theme === 'light', toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    return useContext(ThemeContext)
}
