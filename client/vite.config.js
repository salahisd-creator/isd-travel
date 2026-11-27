import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // الأمان: خادم التطوير يعمل على هذا الحاسوب فقط.
    // لفتح الموقع من الهاتف استعمل نسخة الإنتاج: npm run build ثم npm start (المنفذ 5000)
    host: 'localhost',
    fs: {
      strict: true,
      allow: [here('.'), here('../shared')],
      deny: ['.env', '.env.*', '*.{crt,pem,key,db,sqlite}', '**/storage/**', '**/backups/**']
    },
    proxy: { '/api': { target: 'http://localhost:5000', xfwd: true } }
  },
  preview: { host: 'localhost' }
});
