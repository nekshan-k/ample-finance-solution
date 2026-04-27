'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

export type Theme = 'light' | 'dark'
export type PrimaryColor = 'blue' | 'purple' | 'emerald' | 'rose' | 'amber' | 'cyan' | 'indigo' | 'pink' | 'teal' | 'orange' | 'red' | 'green'

interface ColorShades {
  50: string
  100: string
  200: string
  300: string
  400: string
  500: string
  600: string
  700: string
  800: string
  900: string
}

const shadeSteps: Array<keyof ColorShades> = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]

interface ThemeContextType {
  isDarkMode: boolean
  primaryColor: PrimaryColor
  colorIntensity: number
  gradientIntensity: number
  useGradient: boolean
  setIsDarkMode: (isDark: boolean) => void
  setPrimaryColor: (color: PrimaryColor) => void
  setColorIntensity: (intensity: number) => void
  setGradientIntensity: (intensity: number) => void
  setUseGradient: (useGradient: boolean) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

type ThemePreference = Theme | 'system'

function getSystemDarkMode(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return '0 0 0'
  return `${parseInt(result[1], 16)} ${parseInt(result[2], 16)} ${parseInt(result[3], 16)}`
}

function hexToHSL(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return '0 0% 0%'
  
  let r = parseInt(result[1], 16) / 255
  let g = parseInt(result[2], 16) / 255
  let b = parseInt(result[3], 16) / 255
  
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }
  
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}

export const primaryColors: Record<PrimaryColor, ColorShades> = {
  blue: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a'
  },
  purple: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#a855f7',
    600: '#9333ea',
    700: '#7e22ce',
    800: '#6b21a8',
    900: '#581c87'
  },
  emerald: {
    50: '#ecfdf5',
    100: '#d1fae5',
    200: '#a7f3d0',
    300: '#6ee7b7',
    400: '#34d399',
    500: '#10b981',
    600: '#059669',
    700: '#047857',
    800: '#065f46',
    900: '#064e3b'
  },
  rose: {
    50: '#fff1f2',
    100: '#ffe4e6',
    200: '#fecdd3',
    300: '#fda4af',
    400: '#fb7185',
    500: '#f43f5e',
    600: '#e11d48',
    700: '#be123c',
    800: '#9f1239',
    900: '#881337'
  },
  amber: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f'
  },
  cyan: {
    50: '#ecfeff',
    100: '#cffafe',
    200: '#a5f3fc',
    300: '#67e8f9',
    400: '#22d3ee',
    500: '#06b6d4',
    600: '#0891b2',
    700: '#0e7490',
    800: '#155e75',
    900: '#164e63'
  },
  indigo: {
    50: '#eef2ff',
    100: '#e0e7ff',
    200: '#c7d2fe',
    300: '#a5b4fc',
    400: '#818cf8',
    500: '#6366f1',
    600: '#4f46e5',
    700: '#4338ca',
    800: '#3730a3',
    900: '#312e81'
  },
  pink: {
    50: '#fdf2f8',
    100: '#fce7f3',
    200: '#fbcfe8',
    300: '#f9a8d4',
    400: '#f472b6',
    500: '#ec4899',
    600: '#db2777',
    700: '#be185d',
    800: '#9d174d',
    900: '#831843'
  },
  teal: {
    50: '#83F0F0',
    100: '#75E1E1',
    200: '#66D2D2',
    300: '#58C3C3',
    400: '#3AA5A5',
    500: '#1D8787',
    600: '#006969',
    700: '#005454',
    800: '#003F3F',
    900: '#002A2A'
  },
  orange: {
    50: '#fff7ed',
    100: '#ffedd5',
    200: '#fed7aa',
    300: '#fdba74',
    400: '#fb923c',
    500: '#f97316',
    600: '#ea580c',
    700: '#c2410c',
    800: '#9a3412',
    900: '#7c2d12'
  },
  red: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d'
  },
  green: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d'
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkModeState] = useState<boolean>(false)
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('system')
  const [primaryColor, setPrimaryColorState] = useState<PrimaryColor>('teal')
  const [colorIntensity, setColorIntensityState] = useState<number>(100)
  const [gradientIntensity, setGradientIntensityState] = useState<number>(100)
  const [useGradient, setUseGradientState] = useState<boolean>(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const savedThemePreference = localStorage.getItem('themePreference') as ThemePreference | null
    const legacyDarkMode = localStorage.getItem('isDarkMode')
    const savedColor = localStorage.getItem('primaryColor') as PrimaryColor
    const savedIntensity = parseInt(localStorage.getItem('colorIntensity') || '100')
    const savedGradientIntensity = parseInt(localStorage.getItem('gradientIntensity') || '100')
    const savedGradient = localStorage.getItem('useGradient') !== 'false'
    const nextThemePreference: ThemePreference = savedThemePreference === 'light' || savedThemePreference === 'dark'
      ? savedThemePreference
      : legacyDarkMode === 'true' || legacyDarkMode === 'false'
        ? legacyDarkMode === 'true'
          ? 'dark'
          : 'light'
        : 'system'
    const nextIsDarkMode = nextThemePreference === 'system'
      ? getSystemDarkMode()
      : nextThemePreference === 'dark'
    
    setThemePreferenceState(nextThemePreference)
    setIsDarkModeState(nextIsDarkMode)

    if (savedColor && Object.keys(primaryColors).includes(savedColor)) {
      setPrimaryColorState(savedColor)
    }
    setColorIntensityState(savedIntensity)
    setGradientIntensityState(savedGradientIntensity)
    setUseGradientState(savedGradient)
  }, [])

  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent) => {
      if (themePreference === 'system') {
        setIsDarkModeState(event.matches)
      }
    }

    if (themePreference === 'system') {
      setIsDarkModeState(mediaQuery.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [mounted, themePreference])

  useEffect(() => {
    if (!mounted) return
    
    const root = document.documentElement
    const primaryShades = primaryColors[primaryColor]
    const intensity = colorIntensity / 100

    root.style.setProperty('--primary', hexToHSL(primaryShades[500]))
    root.style.setProperty('--ring', hexToHSL(primaryShades[500]))
    root.style.setProperty('--gradient-start', hexToHSL(primaryShades[500]))
    root.style.setProperty('--gradient-end', hexToHSL(primaryShades[700]))
    root.style.setProperty('--gradient-accent', hexToHSL(primaryShades[300]))

    shadeSteps.forEach((shade) => {
      root.style.setProperty(`--primary-${shade}`, hexToRgb(primaryShades[shade]))
    })

    root.style.setProperty('--color-intensity', intensity.toString())
    root.style.setProperty('--gradient-intensity', (gradientIntensity / 100).toString())

    localStorage.setItem('themePreference', themePreference)
    localStorage.setItem('isDarkMode', isDarkMode.toString())
    localStorage.setItem('primaryColor', primaryColor)
    localStorage.setItem('colorIntensity', colorIntensity.toString())
    localStorage.setItem('gradientIntensity', gradientIntensity.toString())
    localStorage.setItem('useGradient', useGradient.toString())

    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode, primaryColor, colorIntensity, gradientIntensity, useGradient, mounted, themePreference])

  const setIsDarkMode = (isDark: boolean) => {
    setThemePreferenceState(isDark ? 'dark' : 'light')
    setIsDarkModeState(isDark)
  }

  const setPrimaryColor = (color: PrimaryColor) => {
    setPrimaryColorState(color)
  }

  const setColorIntensity = (intensity: number) => {
    setColorIntensityState(intensity)
  }

  const setGradientIntensity = (intensity: number) => {
    setGradientIntensityState(intensity)
  }

  const setUseGradient = (gradient: boolean) => {
    setUseGradientState(gradient)
  }

  return (
    <ThemeContext.Provider value={{ 
      isDarkMode, 
      primaryColor, 
      colorIntensity, 
      gradientIntensity, 
      useGradient, 
      setIsDarkMode, 
      setPrimaryColor, 
      setColorIntensity, 
      setGradientIntensity, 
      setUseGradient
    }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}

