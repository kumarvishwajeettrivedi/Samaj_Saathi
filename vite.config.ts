import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Enable fast refresh
      fastRefresh: true,
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2015',
    minify: 'terser', // Better compression than esbuild
    cssCodeSplit: true,
    // Optimize chunk size
    chunkSizeWarningLimit: 1000,
    // Enable compression
    reportCompressedSize: true,
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.logs in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.trace'],
      },
      mangle: {
        safari10: true,
      },
    },
    rollupOptions: {
      output: {
        // Optimized manual chunks for better caching
        manualChunks: (id) => {
          // Core React libraries
          if (id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/scheduler/')) {
            return 'react-core';
          }
          // Router
          if (id.includes('node_modules/react-router-dom/') ||
              id.includes('node_modules/react-router/')) {
            return 'router';
          }
          // Animation library (heavy)
          if (id.includes('node_modules/framer-motion/')) {
            return 'framer';
          }
          // State management
          if (id.includes('node_modules/zustand/')) {
            return 'state';
          }
          // Video libraries (load on demand)
          if (id.includes('node_modules/react-player/') ||
              id.includes('node_modules/hls.js/')) {
            return 'video';
          }
          // Query library
          if (id.includes('node_modules/@tanstack/')) {
            return 'query';
          }
          // Utils
          if (id.includes('node_modules/')) {
            return 'vendor';
          }
        },
        // Optimize output format
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
    // Optimize sourcemaps for production
    sourcemap: false, // Disable for smaller bundle
  },
  server: {
    port: 3000,
    open: true,
    // Faster HMR
    hmr: {
      overlay: true,
    },
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'zustand',
      'framer-motion',
    ],
    exclude: ['react-player', 'hls.js'], // Load on demand
  },
})
