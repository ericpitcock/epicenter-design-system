import { fileURLToPath, URL } from 'node:url'

import ViteYaml from '@modyfi/vite-plugin-yaml'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import svgLoader from 'vite-svg-loader'

export default defineConfig({
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
      },
    }
  },
  plugins: [
    vue(),
    react(),
    svgLoader(),
    ViteYaml(),
  ],
  resolve: {
    alias: {
      // use packages directly from source
      // base.scss sits at the package root; generated icons live in icons/.
      // Order matters: the first matching key wins.
      '@ericpitcock/epicenter-icons-vue/base.scss': fileURLToPath(new URL('./packages/epicenter-icons-vue/base.scss', import.meta.url)),
      '@ericpitcock/epicenter-icons-react/base.scss': fileURLToPath(new URL('./packages/epicenter-icons-react/base.scss', import.meta.url)),
      '@ericpitcock/epicenter-icons-vue': fileURLToPath(new URL('./packages/epicenter-icons-vue/icons', import.meta.url)),
      '@ericpitcock/epicenter-icons-react': fileURLToPath(new URL('./packages/epicenter-icons-react/icons', import.meta.url)),
      '@ericpitcock/epicenter-styles': fileURLToPath(new URL('./packages/epicenter-styles/dist', import.meta.url)),
    }
  },
})
