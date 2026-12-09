/** @type {import('tailwindcss').Config} */
module.exports = {
  safelist: ['tone-blue', 'tone-teal', 'tone-amber'],
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: { ink: '#0C1018', paper: '#F5F1E8', accent: '#5B46D9', mute: '#4A5266', rule: '#DDD5C3', navy: '#182235', night: '#0C1018', slate2: '#182235', violet: '#B8AAFF', mint: '#76E2C2', teal: '#0F766E', amber: '#B45309', gold: '#D9A82B' },
      fontFamily: {
        serif: ['Charter', 'Iowan Old Style', 'Georgia', 'Cambria', 'serif'],
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Inter', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
}
