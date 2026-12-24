'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Theme = light/dark mode only. Brand colours are fixed design tokens (app/styles/tokens.css);
 * the old runtime colour/intensity picker has been retired.
 */

export type Theme = 'light' | 'dark'
type ThemePreference = Theme | 'system'

interface ThemeContextType {
  isDarkMode: boolean
  setIsDarkMode: (isDark: boolean) => void
  toggleDarkMode: () => void
  /** Kept for existing components: brand gradients are always on. */
  useGradient: true
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const RETIRED_KEYS = ['primaryColor', 'colorIntensity', 'gradientIntensity', 'useGradient']
const RETIRED_CSS_VARS = [
  '--primary',
  '--ring',
  '--gradient-start',
  '--gradient-end',
  '--gradient-accent',
  '--color-intensity',
  '--gradient-intensity',
  ...[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((s) => `--primary-${s}`),
]

function getSystemDarkMode(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function readPreference(): ThemePreference {
  const saved = localStorage.getItem('themePreference')
  if (saved === 'light' || saved === 'dark') return saved
  const legacy = localStorage.getItem('isDarkMode')
  if (legacy === 'true') return 'dark'
  if (legacy === 'false') return 'light'
  return 'system'
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>('system')
  const [isDarkMode, setIsDarkModeState] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const pref = readPreference()
    setPreference(pref)
    setIsDarkModeState(pref === 'system' ? getSystemDarkMode() : pref === 'dark')

    // Clean up anything the retired colour picker left behind.
    RETIRED_KEYS.forEach((k) => localStorage.removeItem(k))
    RETIRED_CSS_VARS.forEach((v) => document.documentElement.style.removeProperty(v))
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted || preference !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setIsDarkModeState(e.matches)
    setIsDarkModeState(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [mounted, preference])

  useEffect(() => {
    if (!mounted) return
    document.documentElement.classList.toggle('dark', isDarkMode)
    localStorage.setItem('themePreference', preference)
    localStorage.setItem('isDarkMode', String(isDarkMode))
  }, [isDarkMode, preference, mounted])

  const setIsDarkMode = useCallback((isDark: boolean) => {
    setPreference(isDark ? 'dark' : 'light')
    setIsDarkModeState(isDark)
  }, [])

  const toggleDarkMode = useCallback(() => setIsDarkMode(!isDarkMode), [isDarkMode, setIsDarkMode])

  const value = useMemo<ThemeContextType>(
    () => ({ isDarkMode, setIsDarkMode, toggleDarkMode, useGradient: true }),
    [isDarkMode, setIsDarkMode, toggleDarkMode],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
