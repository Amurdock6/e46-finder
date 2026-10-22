import { defineConfig, loadEnv, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendUrl = env.REACT_APP_BACKEND_URL || env.VITE_BACKEND_URL || (mode === 'development' ? 'http://localhost:5000' : '');
  const googleClientId = env.REACT_APP_GOOGLE_CLIENT_ID || env.VITE_GOOGLE_CLIENT_ID || '';

  return {
    plugins: [
      {
        name: 'jsx-in-js',
        enforce: 'pre',
        transform(code, id) {
          if (!/\/src\/.*\.js$/.test(id)) return;
          return transformWithOxc(code, id, {
            lang: 'jsx',
            jsx: { runtime: 'automatic', refresh: mode === 'development' },
            sourcemap: true,
          });
        },
      },
      react({
        include: /\.(js|jsx|ts|tsx)$/,
      }),
    ],
    define: {
      'process.env.REACT_APP_BACKEND_URL': JSON.stringify(backendUrl),
      'process.env.REACT_APP_GOOGLE_CLIENT_ID': JSON.stringify(googleClientId),
    },
    optimizeDeps: {
      entries: ['index.html'],
      rolldownOptions: {
        moduleTypes: { '.js': 'jsx' },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/setupTests.js',
    },
  };
});
