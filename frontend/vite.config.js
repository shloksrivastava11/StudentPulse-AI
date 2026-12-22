// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'

// export default defineConfig({
//   plugins: [react(), tailwindcss()],
//   server: { proxy: { '/api': 'http://127.0.0.1:5000' } },
// })
// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'

// export default defineConfig({
//   base: '/StudentPulse-AI/',
//   plugins: [react(), tailwindcss()],
//   server: {
//     proxy: {
//       '/api': 'http://127.0.0.1:5000',
//     },
//   },
// })
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: process.env.GITHUB_ACTIONS
    ? '/StudentPulse-AI/'
    : '/',

  plugins: [react(), tailwindcss()],

  server: {
    proxy: {
      '/api': 'http://127.0.0.1:5000',
    },
  },
})
