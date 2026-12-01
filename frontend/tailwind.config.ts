import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        // AutoDash Design System
        brand: {
          DEFAULT: '#00d4ff',
          dark:    '#0097b8',
          glow:    'rgba(0, 212, 255, 0.3)',
        },
        surface: {
          DEFAULT: '#0a0e1a',
          elevated: '#111827',
          card:     '#1a2235',
          border:   '#1e2d3d',
        },
        telemetry: {
          safe:     '#22c55e',
          warn:     '#f59e0b',
          critical: '#ef4444',
          info:     '#3b82f6',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-brand':  'linear-gradient(135deg, #00d4ff 0%, #0097b8 100%)',
        'grid-pattern':    'linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
      boxShadow: {
        'brand-sm':  '0 0 10px rgba(0, 212, 255, 0.2)',
        'brand-md':  '0 0 20px rgba(0, 212, 255, 0.3)',
        'brand-lg':  '0 0 40px rgba(0, 212, 255, 0.4)',
        'critical':  '0 0 20px rgba(239, 68, 68, 0.4)',
        'warn':      '0 0 20px rgba(245, 158, 11, 0.4)',
        'safe':      '0 0 20px rgba(34, 197, 94, 0.3)',
      },
      animation: {
        'pulse-brand':    'pulse-brand 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-critical': 'pulse-critical 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up':   'accordion-up 0.2s ease-out',
      },
      keyframes: {
        'pulse-brand': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 10px rgba(0, 212, 255, 0.2)' },
          '50%':       { opacity: '0.8', boxShadow: '0 0 30px rgba(0, 212, 255, 0.5)' },
        },
        'pulse-critical': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(239, 68, 68, 0.3)' },
          '50%':       { boxShadow: '0 0 30px rgba(239, 68, 68, 0.6)' },
        },
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up':   { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
