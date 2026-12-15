import type { Config } from 'tailwindcss';
// TZ 4.1.7: qorong'i uslub, aniq ranglar va 6–8 px burchaklar
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { bg: '#090A0F', card: '#12141D', line: '#1F2433', accent: '#CCFF00', warn: '#FF2A54', muted: '#8B91A6', ink: '#ECEEF4' },
      fontFamily: { mono: ['var(--font-mono)', 'ui-monospace', 'monospace'], sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
      borderRadius: { DEFAULT: '6px', md: '6px', lg: '8px', xl: '8px', '2xl': '8px' }
    }
  },
  plugins: []
};
export default config;
