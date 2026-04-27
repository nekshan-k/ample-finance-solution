'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/app/context/ThemeContext'

export default function ThemeModeToggle() {
  const { isDarkMode, setIsDarkMode } = useTheme()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <motion.div
        className="fixed right-4 top-24 z-40 sm:right-6 sm:top-28"
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.45 }}
      >
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          aria-label="Toggle theme selector"
          className="relative flex h-12 w-12 items-center justify-center rounded-full border border-border/60 bg-background/90 text-foreground backdrop-blur-xl sm:h-14 sm:w-14"
        >
          <span className="absolute inset-0 rounded-full bg-primary/10" />
          <motion.div
            animate={{ rotate: isDarkMode ? 180 : 0, scale: isOpen ? 1.08 : 1 }}
            transition={{ duration: 0.35 }}
            className="relative z-10"
          >
            {isDarkMode ? <Moon className="h-5 w-5 sm:h-6 sm:w-6" /> : <Sun className="h-5 w-5 sm:h-6 sm:w-6" />}
          </motion.div>
          <motion.span
            className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-primary"
            animate={{ scale: [1, 1.35, 1], opacity: [0.85, 0.45, 0.85] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -10 }}
              transition={{ duration: 0.2 }}
              className="fixed right-4 top-40 z-50 w-[calc(100vw-2rem)] max-w-[240px] rounded-2xl border border-border/60 bg-background/95 p-3 backdrop-blur-xl sm:right-6 sm:top-44"
            >
              <div className="mb-3 px-1 text-xs font-semibold uppercase tracking-[0.24em] text-primary/70">
                Theme Mode
              </div>

              <div className="grid gap-2">
                <motion.button
                  onClick={() => {
                    setIsDarkMode(false)
                    setIsOpen(false)
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
                    !isDarkMode
                      ? 'bg-primary/15 text-primary'
                      : 'text-foreground/70 hover:bg-primary/5 hover:text-foreground'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Sun className="h-4 w-4" />
                    Light Mode
                  </span>
                  {!isDarkMode && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                </motion.button>

                <motion.button
                  onClick={() => {
                    setIsDarkMode(true)
                    setIsOpen(false)
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isDarkMode
                      ? 'bg-primary/15 text-primary'
                      : 'text-foreground/70 hover:bg-primary/5 hover:text-foreground'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Moon className="h-4 w-4" />
                    Dark Mode
                  </span>
                  {isDarkMode && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                </motion.button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-30"
              onClick={() => setIsOpen(false)}
            />
          </>
        )}
      </AnimatePresence>
    </>
  )
}