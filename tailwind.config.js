/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        surface: 'var(--surface)',
        muted: 'var(--muted)',
        border: 'var(--border)',
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        danger: 'var(--danger)',
        ring: 'var(--ring)',
        black: {
          DEFAULT: 'var(--color-black)',
          2: 'var(--black-02)',
          3: 'var(--black-03)',
          5: 'var(--black-05)',
          8: 'var(--black-08)',
          12: 'var(--black-12)',
          18: 'var(--black-18)',
          40: 'var(--black-40)',
          58: 'var(--black-58)',
          72: 'var(--black-72)',
        },
        yellow: {
          DEFAULT: 'var(--color-yellow)',
          8: 'var(--yellow-08)',
          12: 'var(--yellow-12)',
          18: 'var(--yellow-18)',
          30: 'var(--yellow-30)',
        },
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
      },
      fontSize: {
        xs: ['var(--text-xs)', { lineHeight: '1.4' }],
        sm: ['var(--text-sm)', { lineHeight: '1.45' }],
        base: ['var(--text-base)', { lineHeight: '1.45' }],
        md: ['var(--text-md)', { lineHeight: '1.45' }],
        lg: ['var(--text-lg)', { lineHeight: '1.4' }],
        xl: ['var(--text-xl)', { lineHeight: '1.25' }],
        '2xl': ['var(--text-2xl)', { lineHeight: '1.1' }],
      },
      maxWidth: {
        layout: 'var(--layout-max)',
        content: 'var(--content-max)',
      },
      spacing: {
        header: 'var(--header-height)',
        rail: 'var(--rail-width)',
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
        'in-out': 'var(--ease-in-out)',
        drawer: 'var(--ease-drawer)',
      },
      transitionDuration: {
        instant: 'var(--duration-instant)',
        fast: 'var(--duration-fast)',
        base: 'var(--duration-base)',
        medium: 'var(--duration-medium)',
        slow: 'var(--duration-slow)',
      },
      boxShadow: {
        raised: 'var(--shadow-raised)',
        popover: 'var(--shadow-popover)',
      },
    },
  },
  plugins: [],
};
