/** Loose scrapbook cutouts occupy the paper margins rather than the contact notes. */
export function createContactPageDecor(location: 'heading' | 'bottom'): HTMLElement {
  const group = document.createElement('span');
  group.className = `contact-page-decor contact-page-decor-${location}`;
  group.setAttribute('aria-hidden', 'true');
  const drawings = {
    plane: `<path fill="#fff8e2" d="M4 26 82 5l-18 55-22-17-13 12-2-20z"/>
      <path fill="#aaccc6" d="m12 28 62-17-31 29-12 10-2-19z"/>
      <path fill="#d7ece1" d="m29 31 45-20-28 28 16 13 12-41-30 30z"/>
      <path fill="#759e96" d="m29 31 15 10-13 9-2-19zm14 9 3-1 16 13-2 4z"/>
      <path fill="#c291a7" d="M7 47h8v2H7zm11 6h8v2h-8zm14 4h8v2h-8z"/>`,
    laptop: `<path fill="#fff8e2" d="M18 1h61v4h4v33l10 14v7H3v-7l11-14V5h4z"/>
      <path fill="#89949f" d="M19 5h59v34H19z"/>
      <path fill="#cbd4d8" d="M21 6h55v31H21z"/>
      <path fill="#334f64" d="M24 9h49v25H24z"/>
      <path fill="#719caf" d="M27 12h43v19H27z"/>
      <path fill="#a6d3ca" d="M27 25h10v-4h10v-5h10v4h13v11H27z"/>
      <path fill="#f1c6ce" d="M53 16h4v-3h4v3h4v4h-4v3h-4v-3h-4z"/>
      <path fill="#202e3b" d="M47 6h2v2h-2z"/>
      <path fill="#dce1df" d="M19 39h59l12 15H7z"/>
      <path fill="#b3bfc5" d="M24 40h49l7 8H17z"/>
      <path fill="#65737e" d="M25 41h47v2H25zm-3 4h53v2H22z"/>
      <path fill="#dce1df" d="M30 40h2v8h-2zm8 0h2v8h-2zm8 0h2v8h-2zm8 0h2v8h-2zm8 0h2v8h-2z"/>
      <path fill="#a5b2bb" d="M38 49h21v4H38zM7 54h83v3H7z"/>
      <path fill="#e7edeb" d="M40 49h17v3H40z"/>
      <path fill="#7b8995" d="M13 57h72v2H13z"/>`,
    star: `<path fill="#fff8e2" d="M43 4h10v14h7v7h14v10H60v7h-7v15H43V42h-7v-7H21V25h15v-7h7z"/>
      <path fill="#e8b858" d="M45 10h6v14h7v3h10v6H55v7h-4v11h-6V38h-7v-5H27v-6h13v-7h5z"/>
      <path fill="#ffe8a1" d="M45 15h4v14H35v-2h10z"/>`,
    chart: `<path fill="#fff8e2" d="M12 3h72v4h5v49h-5v5H12v-5H7V7h5z"/>
      <path fill="#d1bc96" d="M14 8h68v47H14z"/>
      <path fill="#fff2d5" d="M17 11h62v41H17z"/>
      <path fill="#e3d8b7" d="M19 20h58v1H19zm0 11h58v1H19zm0 11h58v1H19zM29 13h1v37h-1zm15 0h1v37h-1zm15 0h1v37h-1z"/>
      <path fill="#a9c8ad" d="M21 42h7v-7h9v4h10v-14h9v5h10V18h7v30H21z"/>
      <path fill="none" stroke="#5b8e78" stroke-width="3" d="M21 42h8v-7h9v4h9V25h10v5h9V18h8m-7-5 7 5-7 5"/>
      <path fill="#d39b9c" d="M27 30h3v8h-3zm27-7h3v12h-3z"/>`,
    chat: `<path fill="#fff8e2" d="M17 5h61v5h6v35h-6v5H49v5h-6v6H28V50H17v-5h-6V10h6z"/>
      <path fill="#f1c6ce" d="M19 12h57v29H45v6h-6v6h-6V41H19z"/>
      <path fill="#c58b9d" d="M24 17h9v2h-9zm0 5h17v2H24zm0 5h11v2H24z"/>
      <path fill="#fff8e2" d="M48 19h7v4h4v-4h7v12h-4v4h-4v3h-4v-3h-3v-4h-3z"/>
      <path fill="#b9bce7" d="M8 49h4v4h4v4h-4v4H8v-4H4v-4h4z"/>`,
  };
  const types = location === 'heading' ? ['plane', 'chat'] as const : ['laptop', 'star', 'chart'] as const;
  for (const type of types) {
    const sticker = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sticker.setAttribute('viewBox', '0 0 96 64');
    sticker.setAttribute('shape-rendering', 'crispEdges');
    sticker.classList.add('contact-loose-sticker', `contact-loose-${type}`);
    sticker.innerHTML = drawings[type];
    group.append(sticker);
  }
  return group;
}
