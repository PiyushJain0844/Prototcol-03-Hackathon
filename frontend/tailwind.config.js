/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#164B35',
          50: '#EEF5F1',
          100: '#DCE9DC',
          200: '#B8D4BE',
          300: '#8AB797',
          400: '#53906A',
          500: '#2E6E4C',
          600: '#164B35',
          700: '#113E2C',
          800: '#0D3528',
          900: '#08241B',
        },
        emeraldDeep: '#0D3528',
        ivory: '#FFF9EF',
        sage: '#DCE9DC',
        gold: {
          DEFAULT: '#D6AD60',
          light: '#F1DFB6',
          dark: '#B58B3B',
        },
        terracotta: {
          DEFAULT: '#C77B58',
          light: '#E9C5B3',
          dark: '#A45E3E',
        },
        charcoal: '#252C27',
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
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', '"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -10px rgba(13, 53, 40, 0.12)',
        elevated: '0 20px 50px -16px rgba(13, 53, 40, 0.22)',
        goldGlow: '0 10px 30px -10px rgba(214, 173, 96, 0.42)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      backgroundImage: {
        'hero-gradient':
          'radial-gradient(circle at 18% 20%, rgba(220, 233, 220, 0.72), transparent 44%), radial-gradient(circle at 84% 18%, rgba(214, 173, 96, 0.22), transparent 40%), linear-gradient(160deg, #FFF9EF 0%, #F4F7F0 52%, #E8F0E6 100%)',
        'forest-gradient': 'linear-gradient(135deg, #164B35 0%, #0D3528 100%)',
      },
    },
  },
  plugins: [],
};
