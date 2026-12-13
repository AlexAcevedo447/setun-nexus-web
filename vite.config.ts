/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Versión que Sentry asocia a cada error: el commit desplegado.
    __APP_RELEASE__: JSON.stringify(process.env.GITHUB_SHA ?? 'local'),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    // Los casos de uso y el dominio no necesitan DOM: entorno Node, más rápido.
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
})
