// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';

// https://astro.build/config
export default defineConfig({
  site: 'https://widing.dev',
  output: 'static',

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [icon()],

  redirects: {
    '/versions': '/',
    '/v/descent': '/',
    '/v/depth': '/',
    '/v/ledger': '/',
    '/v/blueprint': '/',
  },
});
