/** Small code-native sprites stay sharp and clone cleanly during page turns. */
export function pixelArt(kind: 'games' | 'books' | 'flower', variant = 0): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.classList.add('pixel-illustration');
  if (kind === 'games') svg.innerHTML = '<path fill="#68527c" d="M4 7h16v2h2v11h-6v-3H8v3H2V9h2z"/><path fill="#b9bce7" d="M4 9h16v6h-5v-2H9v2H4z"/><path fill="#fff0c4" d="M6 10h2v2h2v2H8v2H6v-2H4v-2h2z"/><path fill="#f1c6ce" d="M16 10h2v2h-2zm3 3h2v2h-2z"/>';
  else if (kind === 'books') svg.innerHTML = '<path fill="#775135" d="M2 5h8v1h4V5h8v15h-9v1h-2v-1H2z"/><path fill="#fff0c4" d="M4 7h6v1h1v10H4zm10 1h1V7h5v11h-7V8z"/><path fill="#bca878" d="M5 10h4v1H5zm0 3h4v1H5zm10-3h4v1h-4zm0 3h4v1h-4z"/>';
  else {
    const petals = ['#b9bce7', '#f1c6ce', '#b6dfda'][variant % 3];
    svg.innerHTML = `<path fill="#5a8548" d="M11 12h2v10h-2zM5 16h4v2h2v2H7v-2H5zm8-2h4v-2h3v3h-3v2h-4z"/><path fill="#80505d" d="M9 2h6v4h4v6h-4v4H9v-4H5V6h4z"/><path fill="${petals}" d="M10 3h4v4h4v4h-4v4h-4v-4H6V7h4z"/><path fill="#f3c45d" d="M10 7h4v4h-4z"/><path fill="#fff5ce" d="M10 7h2v2h-2z"/>`;
  }
  return svg;
}

export function companyLogo(company: string): HTMLElement {
  const mark = document.createElement('span');
  mark.className = 'company-logo';
  mark.setAttribute('aria-hidden', 'true');
  const start = '<svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">';
  let art = '';
  if (company === 'TD Securities') art = '<path fill="#258342" d="M1 1h30v30H1z"/><path fill="#fff" d="M5 9h12v3h-4v12h-4V12H5zm12 0h7v3h3v9h-3v3h-7V12h4v9h3v-9h-7z"/>';
  else if (company === 'Citadel') art = `
    <g fill="#0c2e69" transform="translate(0 3)">
      <path d="M1 6h6v4H1zm12 0h6v4h-6zm12 0h6v4h-6z"/>
      <path d="M1 11h14.5v4.5H1zm15.5 0H31v4.5H16.5zM1 16.5h30V21H1z"/>
    </g>`;
  else if (company === 'CIBC Capital Markets') art = '<path fill="#a52245" d="M1 1h30v30H1z"/><path fill="#f4c76b" d="M14 6h5l10 10-10 10h-5l10-10z"/><path fill="#fff0c4" d="M13 6h5L8 16l10 10h-5L3 16z"/>';
  else if (company === 'Scotiabank') art = `
    <path fill="#ed101c" d="M0 0h32v32H0z"/>
    <g fill="#fff">
      <path d="M15 5h12v1h-1v1h-1v1h-1v1h-1v1h-8v1h-3v1h-2v2H9v2H8v-3h1v-3h1V8h2V6h3z"/>
      <path d="M14 11h4v1h2v1h1v2h1v4h-1v2h-1v1h-2v1h-4v-1h-2v-1h-1v-2h-1v-4h1v-2h1v-1h2z"/>
      <path d="M23 17h1v2h1v4h-1v2h-1v1h-2v1h-3v1H6v-1h1v-1h1v-1h1v-1h8v-1h3v-1h1v-1h1v-2h1z"/>
    </g>`;
  else {
    const letters = [
      ['#.#','#.#','#.#','#.#','###','...','...'],
      ['##.','#.#','#.#','##.','#..','#..','#..'],
      ['.##','#..','.##','..#','##.','...','...'],
    ];
    const lettering = letters.map((rows, letter) => rows.map((row, y) =>
      Array.from(row).map((pixel, x) => pixel === '#' ? `<rect x="${5 + letter * 8 + x * 2}" y="${10 + y * 2}" width="2" height="2"/>` : '').join('')
    ).join('')).join('');
    art = `<path fill="#f2bd45" d="M8 1h16v2h6v17h-2v4h-4v3h-4v2h-3v2h-2v-2h-3v-2H8v-3H4v-4H2V3h6z"/>
      <path fill="#513324" d="M8 4h16v2h3v13h-2v3h-3v3h-4v2h-4v-2h-4v-3H7v-3H5V6h3z"/>
      <path fill="#715038" d="M8 4h16v2H8z"/>
      <g fill="#f2bd45">${lettering}</g>`;
  }
  mark.innerHTML = start + art + '</svg>';
  return mark;
}
