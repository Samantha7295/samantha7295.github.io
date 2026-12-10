export type ContactKind = 'email' | 'linkedin' | 'github';

/** Small original pixel cutouts, kept as DOM artwork so they bend with the page. */
export function contactSticker(kind: ContactKind): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 96 88');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.classList.add('contact-sticker');
  const art = {
    email: `
      <path fill="#fff8e2" d="M6 22h84v54H6zM12 16h72v66H12z"/>
      <path fill="#9b6172" d="M12 26h72v46H12z"/>
      <path fill="#f1c6ce" d="M15 29h66v40H15z"/>
      <path fill="#d89ba9" d="M15 29h6v5h8v5h8v5h22v-5h8v-5h8v-5h6v40H15z"/>
      <path fill="#ffe4d9" d="M15 29h66v3h-7v5h-8v5h-9v5H39v-5h-9v-5h-8v-5h-7z"/>
      <path fill="#b67889" d="M15 65h6v-5h8v-5h8v3h-6v5h-8v6h-8zm66 0h-6v-5h-8v-5h-8v3h6v5h8v6h8z"/>
      <path fill="#fff0c4" d="M41 43h6v3h3v-3h6v9h-3v3h-3v3h-3v-3h-3v-3h-3z"/>
      <path fill="#b9bce7" d="M73 7h4v4h4v4h-4v4h-4v-4h-4v-4h4z"/>
      <path fill="#f3c45d" d="M23 8h3v9h-3zm-6 6h4v3h-4zm11 3h4v3h-4z"/>`,
    linkedin: `
      <path fill="#fff8e2" d="M16 7h64v73H16zM12 13h72v61H12z"/>
      <path fill="#8891bb" d="M19 14h58v52H19z"/>
      <path fill="#b9bce7" d="M22 17h52v46H22z"/>
      <path fill="#526b94" d="M30 27h7v7h-7zm0 11h7v19h-7zm12 0h6v3h3v-3h9v3h3v16h-7V45h-7v12h-7z"/>
      <path fill="#d5c296" d="M27 71h37v2H27zm8 5h23v2H35z"/>
      <path fill="#b6dfda" d="M33 4h29v11H33z"/>
      <path fill="#8fbdb5" d="M38 4h2v11h-2zm8 0h2v11h-2zm8 0h2v11h-2z"/>
      <path fill="#f3c45d" d="M76 62h4v4h4v4h-4v4h-4v-4h-4v-4h4z"/>`,
    github: `
      <path fill="#fff8e2" d="M10 16h76v56H10zM16 10h64v68H16z"/>
      <path fill="#6c627f" d="M16 19h64v44H16z"/>
      <path fill="#d1cce6" d="M19 22h58v38H19z"/>
      <path fill="#53495f" d="M34 27h6l5 5h11l5-5h6v12h3v10h-3v5h-8v8H44v-8h-7v-5h-4V39h1z"/>
      <path fill="#53495f" d="M45 54v7H33v-3h-6v-5h-3v-6h4v5h4v3h7v-1z"/>
      <path fill="#fff0c4" d="M39 29h2v5h-2zm22 0h2v5h-2z"/>
      <path fill="#b6dfda" d="M24 65h48v7H24z"/>
      <path fill="#587e77" d="M31 65h3v2h-3v3h3v2h-3v-2h-3v-3h3zm31 0h3v2h3v3h-3v2h-3v-2h3v-3h-3z"/>
      <path fill="#f1c6ce" d="M4 8h6v3h3V8h6v9h-3v3h-3v3h-3v-3H7v-3H4z"/>`,
  };
  svg.innerHTML = art[kind];
  return svg;
}

/** Tiny postage, conversation and commit stickers relate to the link beside them. */
export function contactAccent(kind: ContactKind): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.classList.add('contact-accent');
  const art = {
    email: `<path fill="#fff8e2" d="M5 2h22v3h3v22h-3v3H5v-3H2V5h3z"/>
      <path fill="#b6dfda" d="M6 6h20v20H6z"/>
      <path fill="#7da99a" d="M6 6h20v2H6zm0 18h20v2H6zM6 8h2v16H6zm18 0h2v16h-2z"/>
      <path fill="#cb8292" d="M10 11h4v2h4v-2h4v8h-2v2h-2v2h-4v-2h-2v-2h-2z"/>
      <path fill="#fff0c4" d="M10 11h4v2h-4z"/>`,
    linkedin: `<path fill="#fff8e2" d="M5 3h22v3h3v16h-3v3H15v3h-3v3H6V23H2V6h3z"/>
      <path fill="#f1c6ce" d="M6 7h20v14H13v3h-3v-3H6z"/>
      <path fill="#a66b81" d="M9 12h3v3H9zm6 0h3v3h-3zm6 0h3v3h-3z"/>
      <path fill="#ffe4d9" d="M7 7h18v2H7z"/>`,
    github: `<path fill="#fff8e2" d="M5 2h22v3h3v22h-3v3H5v-3H2V5h3z"/>
      <path fill="#f3d890" d="M6 6h20v20H6z"/>
      <path fill="#8b7755" d="M10 9h3v11h7v-8h3v11H10z"/>
      <path fill="#6d9a88" d="M9 7h5v5H9zm10 2h5v5h-5zM9 20h5v5H9z"/>
      <path fill="#d9eed6" d="M10 8h2v2h-2zm10 2h2v2h-2z"/>`,
  };
  svg.innerHTML = art[kind];
  return svg;
}
