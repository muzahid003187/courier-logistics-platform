/** @type {import('tailwindcss').Config} */
import daisyui from 'daisyui';

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dce8ff',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          900: '#0f2557',
        },
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        swiftroute: {
          primary: '#1d4ed8',
          'primary-content': '#ffffff',
          secondary: '#0f172a',
          'secondary-content': '#f8fafc',
          accent: '#f59e0b',
          'accent-content': '#1f2937',
          neutral: '#1e293b',
          'neutral-content': '#f1f5f9',
          'base-100': '#ffffff',
          'base-200': '#f4f6fb',
          'base-300': '#e2e8f0',
          'base-content': '#0f172a',
          info: '#0284c7',
          success: '#059669',
          warning: '#d97706',
          error: '#dc2626',
        },
      },
      'dark',
    ],
    darkTheme: 'dark',
  },
};
