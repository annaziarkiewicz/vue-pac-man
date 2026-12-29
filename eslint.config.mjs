import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import js from '@eslint/js'
import tseslint from '@typescript-eslint/eslint-plugin'
import tsparser from '@typescript-eslint/parser'
import vue from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser'

export default defineConfig([
    globalIgnores(['**/dist/**']),
    js.configs.recommended,
    ...tseslint.configs['flat/recommended'].map(config => ({
        ...config,
        files: ['**/*.{ts,mts,cts,vue}']
    })),
    {
        files: ['**/*.vue'],
        extends: [vue.configs['flat/recommended']],
        languageOptions: {
            parser: vueParser,
            parserOptions: {
                parser: tsparser
            }
        },
        rules: {
            'vue/attributes-order': 'off',
            'vue/html-indent': ['error', 4],
            'vue/html-self-closing': ['warn', {
                html: {
                    void: 'never',
                    normal: 'any',
                    component: 'always'
                }
            }],
            'vue/max-attributes-per-line': 'off',
            'vue/singleline-html-element-content-newline': 'off'
        }
    },
    {
        files: ['src/**/*.{js,mjs,ts,vue}'],
        languageOptions: {
            globals: globals.browser
        }
    },
    {
        files: ['**/*.config.{js,mjs,cjs,ts,mts,cts}'],
        languageOptions: {
            globals: globals.node
        }
    }
])