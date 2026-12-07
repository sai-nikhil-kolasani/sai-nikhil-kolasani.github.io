/** @type {import('tailwindcss').Config} */
module.exports = {
  safelist: ['tone-blue', 'tone-teal', 'tone-amber'],
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: { ink: '#172033', paper: '#F7F8FA', accent: '#1D4ED8', mute: '#475569', rule: '#E2E8F0', navy: '#14243B', teal: '#0F766E', amber: '#B45309', gold: '#D9A82B' },
      fontFamily: {
        serif: ['Charter', 'Iowan Old Style', 'Georgia', 'Cambria', 'serif'],
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Inter', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
}
