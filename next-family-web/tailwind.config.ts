import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        family: {
          cream: '#f6f1e8',
          green: '#063f32',
          gold: '#f8d45c'
        }
      }
    }
  },
  plugins: []
};

export default config;
