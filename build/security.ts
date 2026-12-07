import type { Plugin } from 'vite';

/** GitHub Pages cannot set custom response headers; enforce CSP in built HTML. */
export function productionSecurity(): Plugin {
  return {
    name: 'production-security',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: () => [{
        tag: 'meta',
        attrs: {
          'http-equiv': 'Content-Security-Policy',
          content: [
            "default-src 'none'",
            "script-src 'self'",
            "style-src 'self'",
            "img-src 'self' data:",
            "font-src 'self'",
            "connect-src 'self'",
            "base-uri 'none'",
            "form-action 'none'",
            "object-src 'none'",
            "frame-src 'none'",
          ].join('; '),
        },
        injectTo: 'head-prepend',
      }],
    },
  };
}
