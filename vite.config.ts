import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

function localApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'local-api-contact',
    configureServer(server) {
      for (const key of ['MY_EMAIL', 'N8N_WEBHOOK_URL', 'RESEND_API_KEY', 'RESEND_FROM_EMAIL']) {
        if (env[key] && !process.env[key]) {
          process.env[key] = env[key];
        }
      }

      server.middlewares.use('/api/contact', async (req, res, next) => {
        if (req.url && req.url !== '/' && req.url !== '') {
          return next();
        }

        const chunks: Buffer[] = [];
        req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        req.on('end', async () => {
          try {
            const rawBody = Buffer.concat(chunks).toString('utf8');
            const parsedBody = rawBody ? JSON.parse(rawBody) : {};

            const mockReq = {
              method: req.method,
              headers: req.headers,
              body: parsedBody,
            };

            const mockRes = {
              status(code: number) {
                res.statusCode = code;
                return this;
              },
              json(payload: unknown) {
                if (!res.headersSent) {
                  res.setHeader('Content-Type', 'application/json');
                }
                res.end(JSON.stringify(payload));
                return this;
              },
            };

            const moduleUrl = pathToFileURL(resolve(__dirname, 'api/contact.js')).href;
            const { default: handler } = await import(moduleUrl);
            await handler(mockReq, mockRes);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                success: false,
                message: err instanceof Error ? err.message : 'Local API error.',
              })
            );
          }
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    // Use root base for Vercel; pass --base on CLI when building for GitHub Pages
    base: '/',
    plugins: [react(), localApiPlugin(env)],
  optimizeDeps: {},
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
      },
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ogl: ['ogl'],
        },
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name?.split('.');
          const ext = info?.[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext || '')) {
            return `assets/images/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
      },
    },
    chunkSizeWarningLimit: 1000,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info'],
        passes: 2,
      },
      mangle: {
        safari10: true,
      },
    },
    assetsInlineLimit: 4096,
  },
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
      },
    },
  };
});
