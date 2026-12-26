import { defineConfig } from 'vite'
export default defineConfig({
  appType: 'mpa',
  build: { rollupOptions: { input: ['index.html', 'login.html', 'signup.html', 'dashboard.html'] } }
})
