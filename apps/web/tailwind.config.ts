import type { Config } from 'tailwindcss'
import forms from '@tailwindcss/forms'

export default {
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        mv: {
          deep:     '#050508',
          dark:     '#0A0A0F',
          surface:  '#12121A',
          elevated: '#1A1A26',
          gold: {
            DEFAULT: '#F0C040',
            dim:     '#7A5F20',
            mid:     '#C9962D',
            shine:   '#FFE080',
          },
          purple: {
            DEFAULT: '#8B5CF6',
            deep:    '#1A0A2E',
            mid:     '#4A1A8A',
            neon:    '#C084FC',
          },
          cyan: {
            DEFAULT: '#22D3EE',
            dim:     '#0A3A3A',
            mid:     '#0E7490',
            neon:    '#67E8F9',
          },
          text:  '#F4F4F8',
          muted: '#A0A0B8',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        orbitron: ['Orbitron', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float-up':      'floatUp 6s ease-in-out infinite',
        'pulse-glow':    'pulseGlow 2s ease-in-out infinite',
        'shimmer':       'shimmer 2.5s linear infinite',
        'spin-slow':     'spin 20s linear infinite',
        'eq-bar':        'eqBar 1.2s ease-in-out infinite',
        'fade-in-up':    'fadeInUp 0.6s ease-out forwards',
        'scale-in':      'scaleIn 0.4s ease-out forwards',
        'glow-pulse':    'glowPulse 3s ease-in-out infinite',
        'waveform':      'waveformPulse 1.5s ease-in-out infinite',
      },
      keyframes: {
        floatUp: {
          '0%':   { transform: 'translateY(100vh) rotate(0deg)', opacity: '0' },
          '10%':  { opacity: '0.3' },
          '90%':  { opacity: '0.1' },
          '100%': { transform: 'translateY(-100px) rotate(360deg)', opacity: '0' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(240, 192, 64, 0.4), 0 0 40px rgba(240, 192, 64, 0.2)' },
          '50%':      { boxShadow: '0 0 40px rgba(240, 192, 64, 0.8), 0 0 80px rgba(240, 192, 64, 0.4)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        eqBar: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%':      { transform: 'scaleY(1)' },
        },
        fadeInUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.6', filter: 'blur(40px)' },
          '50%':      { opacity: '1',   filter: 'blur(60px)' },
        },
        waveformPulse: {
          '0%, 100%': { transform: 'scaleY(0.5)' },
          '50%':      { transform: 'scaleY(1.2)' },
        },
      },
      backdropBlur: {
        glass: '20px',
      },
      boxShadow: {
        gold:   '0 0 20px rgba(240, 192, 64, 0.4), 0 0 60px rgba(240, 192, 64, 0.15)',
        purple: '0 0 20px rgba(139, 92, 246, 0.5), 0 0 60px rgba(139, 92, 246, 0.2)',
        cyan:   '0 0 20px rgba(34, 211, 238, 0.4), 0 0 60px rgba(34, 211, 238, 0.15)',
        card:   '0 8px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        modal:  '0 24px 64px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(139, 92, 246, 0.1)',
      },
    },
  },
  plugins: [forms],
} satisfies Config
