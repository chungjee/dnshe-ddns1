import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import fs from 'fs'
import { execSync } from 'child_process'

// 证书路径
const certDir = path.resolve(__dirname, './.vite')
const certPath = path.join(certDir, 'localhost.crt')
const keyPath = path.join(certDir, 'localhost.key')

// 检查并生成自签名证书
if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
  console.log('生成自签名 SSL 证书...')
  if (!fs.existsSync(certDir)) {
    fs.mkdirSync(certDir, { recursive: true })
  }
  try {
    execSync(`openssl req -x509 -newkey rsa:2048 -keyout ${keyPath} -out ${certPath} -days 365 -nodes -subj "/CN=localhost"`)
    console.log('✓ SSL 证书已生成:', certPath)
  } catch (e) {
    console.error('⚠ 证书生成失败:', e.message)
  }
}

// 加载证书
let httpsConfig = undefined
if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
  httpsConfig = {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath),
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@services': path.resolve(__dirname, './src/services'),
      '@store': path.resolve(__dirname, './src/store'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@types': path.resolve(__dirname, './src/types'),
    },
  },
  server: {
    port: 1159,
    host: '::',
    allowedHosts: ['chungjee.cc.cd'],
    https: httpsConfig,
    proxy: {
      '/api': {
        target: 'http://localhost:30000',
        changeOrigin: true,
      },
      '/dxf-service': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-antd': ['antd', '@ant-design/icons'],
          'vendor-charts': ['echarts', 'echarts-for-react'],
          'vendor-visualization': ['fabric', 'react-svg-pan-zoom', 'leaflet', 'react-leaflet'],
        },
      },
    },
  },
})
