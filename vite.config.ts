import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

export default defineConfig(({ isPreview, mode }) => ({
  base: './',
  plugins: [{
    name: 'analytics-tag',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const tag = process.env.ANALYTICS_TAG?.trim();
        return tag ? html.replace('</head>', () => `  ${tag}\n  </head>`) : html;
      },
    },
  }],
  preview: isPreview && mode === 'lan' ? {
    host: true,
    strictPort: true,
    https: {
      cert: readFileSync(new URL('./.certs/cert.pem', import.meta.url)),
      key: readFileSync(new URL('./.certs/key.pem', import.meta.url)),
    },
  } : undefined,
}));
