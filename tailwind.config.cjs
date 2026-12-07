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
        sans: ['Arial', 'Helvetica', 'sans-serif'],
        serif: ['ui-serif', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        mono: ['"SFMono-Regular"', 'Consolas', 'ui-monospace', 'Menlo', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
