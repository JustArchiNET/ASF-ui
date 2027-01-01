import { execSync } from 'node:child_process';
import { fileURLToPath, URL } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig, loadEnv } from 'vite';
import { bootPlugin } from './build/bootPlugin.ts';

function getCommitHash() {
  try {
    return execSync('git rev-parse --short=7 HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return '0000000';
  }
}

export default defineConfig(({ mode }) => {
  // Set ASF_URL in .env.local to develop against an ASF on another machine
  const target = loadEnv(mode, import.meta.dirname, 'ASF_').ASF_URL ?? 'http://localhost:1242';

  return {
    base: './',
    plugins: [vue(), bootPlugin()],
    define: {
      __APP_HASH__: JSON.stringify(getCommitHash()),
    },
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      // By default only the IPv6 address of "localhost" may be used. Firefox on Windows then often needs two seconds longer
      // to open a WebSocket, which delays the log.
      host: '127.0.0.1',
      open: true,
      proxy: {
        '/api': { target, ws: true },
        '/swagger': { target },
      },
    },
    build: {
      // The boot script loads all styles up front and checks their integrity, so they have to be in a single file
      cssCodeSplit: false,
      modulePreload: false,
      rolldownOptions: {
        output: {
          entryFileNames: 'scripts/[name]-[hash].js',
          chunkFileNames: 'scripts/[name]-[hash].js',
          assetFileNames: 'media/[name]-[hash][extname]',
        },
      },
    },
  };
});
