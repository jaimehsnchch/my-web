import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.VITE_API_URL || 'http://localhost:8000'

  return {
    plugins: [react()],
    server: {
      // 开发时把 /api 请求代理到后端，无需在代码里写死地址
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      // 代码分割优化
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom'],
            'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
            'mediapipe-vendor': ['@mediapipe/tasks-vision'],
            'tensorflow-vendor': ['@tensorflow/tfjs'],
          }
        }
      },
      // 提高chunk大小警告阈值
      chunkSizeWarningLimit: 1000,
    },
    // 生产环境移除console
    esbuild: {
      drop: mode === 'production' ? ['console', 'debugger'] : [],
    },
  }
})
