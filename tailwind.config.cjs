module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#eee9e3',
        foreground: '#050505',
        paper: '#EEE9E3',
        cream: '#f7f3ee',
        accent: '#ff4d00',
        'accent-soft': '#ff8051',
        limecard: '#d9ff63',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Arial', 'Helvetica', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        mono: ['"JetBrains Mono"', '"SFMono-Regular"', 'Consolas', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
