import { defineConfig } from 'vite';
import { productionSecurity } from './build/security';

export default defineConfig({
  // Relative assets work on both username.github.io and repository Pages sites.
  base: './',
  plugins: [productionSecurity()],
});
