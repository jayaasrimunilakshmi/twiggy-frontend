import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const webRootDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, webRootDir, 'VITE_');
  const devProxyTarget = env.VITE_DEV_PROXY_TARGET?.trim() || 'http://localhost:4000';

  return {
    root: webRootDir,
    envDir: webRootDir,
    envPrefix: 'VITE_',
    resolve: {
      alias: {
        '@twiggy/shared': resolve(webRootDir, 'src/shared/index.ts'),
      },
    },
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: devProxyTarget,
          changeOrigin: true,
        },
        '/health': {
          target: devProxyTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
