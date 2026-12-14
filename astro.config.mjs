import { defineConfig } from 'astro/config';
import { tienda } from './cliente/tienda.config.ts';

export default defineConfig({
  site: tienda.dominio,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
});
