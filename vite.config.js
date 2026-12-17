import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Link previews (WhatsApp, iMessage, LinkedIn…) need the site's full address
// for the preview image. Vercel tells the build its address through
// VERCEL_PROJECT_PRODUCTION_URL, so nobody has to type it in. On your own
// computer it's empty, and the image path simply stays relative.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '';

const fillSiteUrl = {
  name: 'fill-site-url',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), fillSiteUrl],
});
