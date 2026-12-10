import { favouriteBooks } from '../data/books';

export function createBookshelf(): HTMLElement {
  const section = document.createElement('section');
  section.className = 'bookshelf';
  section.setAttribute('aria-label', 'Honourable book mentions');
  const shelf = document.createElement('div');
  shelf.className = 'bookshelf-books';
  const detail = document.createElement('div');
  detail.className = 'bookshelf-detail';
  detail.setAttribute('role', 'status');
  detail.textContent = 'a little shelf for my favourite reads. pick a book!';
  const row = document.createElement('div');
  row.className = 'bookshelf-row';
  shelf.append(row);
  for (let i = 0; i < Math.max(6, favouriteBooks.length); i++) {
    const book = favouriteBooks[i];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shelf-book';
    const bookHeight = Math.max(116 + (i * 7 % 19), (book?.title.length ?? 0) * 4.6 + 26);
    button.style.setProperty('--book-height', `${Math.ceil(bookHeight)}px`);
    button.style.setProperty('--book-colour', ['#b9bce7','#cb8292','#68a9a1','#c49a59','#839461','#8eabc5'][i % 6]);
    button.setAttribute('aria-label', book ? `${book.title}${book.author ? ` by ${book.author}` : ''}` : `Book ${i + 1}: to be added`);
    button.setAttribute('aria-pressed', 'false');
    button.title = book?.title ?? 'Book to be added';
    const spine = document.createElement('span');
    const spineTitle = (book?.title ?? '✦').replace(/[’‘]/g, "'");
    spineTitle.split(/(')/).forEach(part => {
      if (part !== "'") { spine.append(document.createTextNode(part)); return; }
      const apostrophe = document.createElement('i');
      apostrophe.className = 'spine-apostrophe';
      apostrophe.textContent = "'";
      spine.append(apostrophe);
    });
    // Fit the full title along the spine after the local pixel font is ready.
    const fitTitle = (): void => {
      const context = document.createElement('canvas').getContext('2d');
      if (!context) return;
      context.font = '12px "Pond Pixel", monospace';
      const width = context.measureText(spine.textContent ?? '').width;
      const fontSize = Math.min(12, (bookHeight - 26) / Math.max(width, 1) * 12);
      spine.style.fontSize = `${Math.floor(fontSize * 10) / 10}px`;
    };
    if (document.fonts.status === 'loaded') fitTitle();
    else void document.fonts.ready.then(fitTitle);
    button.append(spine);
    button.addEventListener('click', () => {
      const wasSelected = button.getAttribute('aria-pressed') === 'true';
      shelf.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', 'false'));
      button.setAttribute('aria-pressed', String(!wasSelected));
      detail.replaceChildren();
      if (wasSelected) { detail.textContent = 'a little shelf for my favourite reads. pick a book!'; return; }
      const title = document.createElement('strong');
      title.textContent = book?.title ?? 'a favourite read is coming here';
      const note = document.createElement('p');
      note.textContent = book ? [book.author, book.note].filter(Boolean).join(' — ') : 'my honourable mentions will live on this shelf.';
      detail.append(title, note);
    });
    row.append(button);
  }
  section.append(shelf, detail);
  return section;
}
