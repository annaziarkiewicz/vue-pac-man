import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
    base: '/applications/vue-pac-man/',
    plugins: [vue()],
    resolve: {
        dedupe: ['vue'],
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    css: {
        preprocessorOptions: {
            scss: {
                additionalData: `
                    @use "vue-design-system/styles/variables.scss" as *;
                    @use "vue-design-system/styles/mixins.scss" as *;
                `
            }
        }
    }
})