import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// En desarrollo, el navegador llama /api-sales/... (mismo origen que Vite).
// Vite reenvía al backend (Azure o localhost) → sin error CORS.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const proxyTarget = (key: string, fallback: string) =>
    env[key] || fallback;

  return {
    plugins: [react()],
    server: {
      port: Number(env.VITE_DEV_PORT) || 5174,
      strictPort: false,
      proxy: {
        '/api-login': {
          target: proxyTarget(
            'PROXY_LOGIN',
            'https://sigcao-auth.lemonrock-426a7f42.westus2.azurecontainerapps.io'
          ),
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api-login/, '/api'),
        },
        '/api-sales': {
          target: proxyTarget(
            'PROXY_SALES',
            'https://sigcao-ventas.lemonrock-426a7f42.westus2.azurecontainerapps.io'
          ),
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api-sales/, '/api/limbo'),
        },
        '/api-limbo': {
          target: proxyTarget(
            'PROXY_LIMBO',
            'https://sigcao-orchestrator.lemonrock-426a7f42.westus2.azurecontainerapps.io'
          ),
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api-limbo/, '/api'),
        },
        '/api-optometry': {
          target: proxyTarget(
            'PROXY_OPTOMETRY',
            'https://sigcao-optometria.lemonrock-426a7f42.westus2.azurecontainerapps.io'
          ),
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api-optometry/, '/api'),
        },
        '/api-workshop': {
          target: proxyTarget('PROXY_WORKSHOP', 'http://localhost:8082'),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api-workshop/, '/api'),
        },
        '/api-admin': {
          target: proxyTarget(
            'PROXY_ADMIN',
            'https://sigcao-admin.lemonrock-426a7f42.westus2.azurecontainerapps.io'
          ),
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api-admin/, '/api'),
        },
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
