/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable dark mode with class strategy
  safelist: [
    'bg-cyra-menstrual', 'text-cyra-menstrual', 'border-cyra-menstrual', 'bg-cyra-menstrualLight', 'ring-cyra-menstrual',
    'bg-cyra-follicular', 'text-cyra-follicular', 'border-cyra-follicular', 'bg-cyra-follicularLight', 'ring-cyra-follicular',
    'bg-cyra-ovulation', 'text-cyra-ovulation', 'border-cyra-ovulation', 'bg-cyra-ovulationLight', 'ring-cyra-ovulation',
    'bg-cyra-luteal', 'text-cyra-luteal', 'border-cyra-luteal', 'bg-cyra-lutealLight', 'ring-cyra-luteal',
    'bg-cyra-premenstrual', 'text-cyra-premenstrual', 'border-cyra-premenstrual', 'bg-cyra-premenstrualLight', 'ring-cyra-premenstrual',
  ],
  theme: {
    extend: {
      colors: {
        cyra: {
          bg: "#F5EDE3",
          card: "#FFFDFB",
          text: "#2C2C2A",
          muted: "#8F8980",
          menstrual: "#B83A3A",
          follicular: "#5F9EA0",
          ovulation: "#FFB6C1",
          luteal: "#B19CD9",
          premenstrual: "#B83A3A",
          menstrualLight: "rgba(184, 58, 58, 0.08)",
          follicularLight: "rgba(95, 158, 160, 0.08)",
          ovulationLight: "rgba(255, 182, 193, 0.08)",
          lutealLight: "rgba(177, 156, 217, 0.08)",
          premenstrualLight: "rgba(184, 58, 58, 0.08)",
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'topographic': `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23E5D5C8' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      },
      animation: {
        'pulse-glow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4px)' },
        }
      }
    },
  },
  plugins: [],
}
