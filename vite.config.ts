
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // Säkerställer att appen fungerar i underkataloger och sandlådor
});
