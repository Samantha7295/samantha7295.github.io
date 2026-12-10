import { contactLinks } from '../data/profile';
import { contactSticker, contactAccent, type ContactKind } from './contact-stickers';
import { createContactArrow } from './contact-arrow';
import { createContactPageDecor } from './contact-page-decor';

export function createContactScrapbook(): HTMLElement {
  const page = document.createElement('div');
  page.className = 'contact-scrapbook';
  const intro = document.createElement('p');
  intro.className = 'contact-scrapbook-intro';
  intro.textContent = 'a few little ways to find me';
  const list = document.createElement('ul');
  list.className = 'contact-scraps';
  const notes: Record<ContactKind, string> = {
    email: 'feel free to message me',
    linkedin: 'let’s connect',
    github: 'a peek at my projects',
  };
  for (const contact of contactLinks) {
    const kind = contact.label as ContactKind;
    const item = document.createElement('li');
    item.className = `contact-scrap contact-scrap-${kind}`;
    const link = document.createElement('a');
    link.href = contact.href;
    if (contact.href.startsWith('https:')) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    const art = document.createElement('span');
    art.className = 'contact-cutout';
    art.append(contactSticker(kind));
    const note = document.createElement('span');
    note.className = 'contact-note';
    const label = document.createElement('span');
    label.className = 'contact-note-label';
    label.textContent = contact.label;
    const value = document.createElement('span');
    value.className = 'contact-note-value';
    value.textContent = contact.value;
    const caption = document.createElement('span');
    caption.className = 'contact-note-caption';
    caption.textContent = notes[kind];
    note.append(label, value, caption, contactAccent(kind));
    link.append(art, createContactArrow(kind), note);
    item.append(link);
    list.append(item);
  }
  page.append(intro, list, createContactPageDecor('bottom'));
  return page;
}
