import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const BACKEND = "http://localhost:5000";

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES === "true" ? "/MERN-FSD/" : "/",
  server: {
    proxy: {
      "/api": { target: BACKEND, changeOrigin: true },
    },
  },
})