export const colors = {
  bg: {
    deep:     '#050508',
    dark:     '#0A0A0F',
    surface:  '#12121A',
    elevated: '#1A1A26',
    glass:    'rgba(26, 26, 38, 0.7)',
  },
  gold: {
    dim:    '#7A5F20',
    mid:    '#C9962D',
    bright: '#F0C040',
    shine:  '#FFE080',
  },
  purple: {
    deep:   '#1A0A2E',
    mid:    '#4A1A8A',
    bright: '#8B5CF6',
    neon:   '#C084FC',
  },
  cyan: {
    dim:    '#0A3A3A',
    mid:    '#0E7490',
    bright: '#22D3EE',
    neon:   '#67E8F9',
  },
  text: {
    primary:   '#F4F4F8',
    secondary: '#A0A0B8',
    muted:     '#5A5A72',
  },
  status: {
    success: '#10B981',
    error:   '#EF4444',
    warning: '#F59E0B',
  },
  border: {
    gold:   'rgba(240, 192, 64, 0.15)',
    purple: 'rgba(139, 92, 246, 0.2)',
    white:  'rgba(255, 255, 255, 0.08)',
  },
} as const

export type Colors = typeof colors
