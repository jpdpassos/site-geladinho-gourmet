import { defineConfig } from 'vite';

// Regex que cobre qualquer import cujo especificador comece com https://
const CDN_RE = /^https?:\/\//;

export default defineConfig({
  // GitHub Pages serves this project from its repository subpath.
  base: '/site-geladinho-gourmet/',

  // Não tentar pré-bundlizar specifiers que começam com https://
  optimizeDeps: {
    exclude: [
      'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
      'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js',
    ],
  },

  plugins: [
    {
      // Plugin que marca imports https:// como externos para o Rollup
      name: 'cdn-external',
      enforce: 'pre',
      resolveId(id) {
        if (CDN_RE.test(id)) {
          // "external" = Rollup não inclui no bundle, mantém o import literal
          return { id, external: true };
        }
      },
    },
  ],

  build: {
    rollupOptions: {
      // Marcar como externo qualquer import que seja URL absoluta
      external: (id) => CDN_RE.test(id),
    },
  },
});
