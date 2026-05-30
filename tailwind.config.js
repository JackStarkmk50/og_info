/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0F1117',
          card: '#1A1D27',
          border: '#2A2D37',
        },
        accent: {
          DEFAULT: '#3B82F6',
          ps4: '#3B82F6',
          ps5: '#8B5CF6',
          pc: '#10B981',
        },
      },
    },
  },
  plugins: [],
}
