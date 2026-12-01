/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F2F3F1',
        surface: '#FFFFFF',
        ink: '#222429',
        muted: '#70757A',
        line: '#E3E5E2',
        paper: '#EAF7E4',
        brand: {
          50: '#EEF9E9',
          100: '#DCF2D3',
          200: '#BCE5AC',
          500: '#44A635',
          700: '#0B7A33',
          900: '#005A28',
        },
        acid: '#AAE641',
        accent: {
          DEFAULT: '#E23A32',
          50: '#FDECEA',
        },
        warn: {
          DEFAULT: '#E8590C',
          50: '#FFF1E8',
        },
        info: {
          DEFAULT: '#3C82FF',
          50: '#EAF1FF',
        },
      },
      fontFamily: {
        sans: ['Manrope Variable', 'Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Manrope Variable', 'Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        card: '28px',
        btn: '9999px',
        modal: '32px',
      },
      boxShadow: {
        soft: '0 2px 10px rgba(34,36,41,.05)',
        lift: '0 26px 60px -28px rgba(0,90,40,.35)',
      },
    },
  },
  plugins: [],
}
