import { notebookTabs, type NotebookTab } from '../data/profile';
import { createNotebookContent } from './notebook-content';
import { createDockEntry } from './dock-entry';
import { createNotebookFlourish } from './notebook-flourish';
import { createNotebookFlowers, createNotebookBorderFlowers } from './notebook-flowers';
import { fitExperiencePage } from './fit-experience';
import { createContactPageDecor } from './contact-page-decor';
import { fitContactArrows } from './contact-arrow';
import { createNotebookAudio } from '../effects/notebook-audio';

/** The dock notebook opens to accessible, keyboard-navigable bookmarks. */
export function createNotebook() {
  const dialog = document.createElement('dialog');
  dialog.className = 'notebook-dialog';
  dialog.setAttribute('aria-labelledby', 'notebook-title');
  const sheet = document.createElement('div');
  sheet.className = 'notebook-sheet';
  let opening: Animation | undefined;
  let tabMotion: Animation[] = [];
  const close = document.createElement('button');
  close.type = 'button'; close.className = 'notebook-close'; close.textContent = '×';
  close.setAttribute('aria-label', 'Back to pond');
  const header = document.createElement('header');
  const title = document.createElement('h2');
  title.id = 'notebook-title';
  header.append(title);
  const tabs = document.createElement('div');
  tabs.className = 'notebook-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'About Sam');
  const content = document.createElement('div');
  content.className = 'notebook-content';
  content.id = 'notebook-content';
  content.setAttribute('role', 'tabpanel');
  const footer = document.createElement('footer');
  footer.className = 'notebook-footer';
  const flowers = document.createElement('span');
  flowers.className = 'notebook-flowers';
  footer.append(flowers, createNotebookFlourish());
  const tabButtons = new Map<NotebookTab, HTMLButtonElement>();
  let currentTab: NotebookTab | undefined;
  function select(id: NotebookTab): void {
    if (currentTab === id) return;
    const animate = currentTab !== undefined && dialog.open && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const selected = notebookTabs.find(tab => tab.id === id)!;
    currentTab = id;
    title.textContent = selected.label;
    header.dataset.page = id;
    header.querySelector('.contact-page-decor')?.remove();
    if (id === 'contact') header.append(createContactPageDecor('heading'));
    const variant = notebookTabs.findIndex(tab => tab.id === id);
    flowers.replaceChildren(...createNotebookFlowers(variant));
    flowers.dataset.page = id;
    sheet.querySelector('.notebook-border-flowers')?.remove();
    sheet.append(createNotebookBorderFlowers(variant));
    content.dataset.page = id;
    content.replaceChildren(createNotebookContent(id));
    fitExperiencePage(content);
    fitContactArrows(content);
    void document.fonts.ready.then(() => {
      if (currentTab === id) { fitExperiencePage(content); fitContactArrows(content); }
    });
    content.scrollTop = 0;
    content.setAttribute('aria-labelledby', `notebook-tab-${id}`);
    for (const [key, button] of tabButtons) {
      button.setAttribute('aria-selected', String(key === id));
      button.tabIndex = key === id ? 0 : -1;
    }
    tabMotion.forEach(animation => animation.cancel());
    tabMotion = animate ? [header, content, footer].map(element => element.animate([
      { transform: 'translateY(3px)' },
      { transform: 'translateY(0)' },
    ], { duration: 120, easing: 'steps(3, end)' })) : [];
  }
  const entry = createDockEntry(() => {
    if (dialog.open) return;
    const origin = entry.button.getBoundingClientRect();
    dialog.showModal();
    fitExperiencePage(content);
    fitContactArrows(content);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const target = dialog.getBoundingClientRect();
      const x = origin.x + origin.width / 2 - target.x - target.width / 2;
      const y = origin.y + origin.height / 2 - target.y - target.height / 2;
      opening?.cancel();
      opening = dialog.animate([
        { transform: `translate(${x}px, ${y}px) scale(.22) rotate(8deg)` },
        { transform: 'translate(0, 0) scale(1) rotate(0)' },
      ], { duration: 650, easing: 'cubic-bezier(.2,.75,.2,1)' });
    }
  });
  for (const tab of notebookTabs) {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = tab.label;
    button.id = `notebook-tab-${tab.id}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', content.id);
    button.addEventListener('click', () => select(tab.id));
    button.addEventListener('keydown', event => {
      const index = notebookTabs.findIndex(item => item.id === tab.id);
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % notebookTabs.length;
      else if (event.key === 'ArrowLeft') next = (index + notebookTabs.length - 1) % notebookTabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = notebookTabs.length - 1;
      else return;
      event.preventDefault();
      select(notebookTabs[next].id);
      tabButtons.get(notebookTabs[next].id)!.focus();
    });
    tabs.append(button); tabButtons.set(tab.id, button);
  }
  close.addEventListener('click', () => dialog.close());
  const resizeObserver = new ResizeObserver(() => {
    fitExperiencePage(content);
    fitContactArrows(content);
  });
  resizeObserver.observe(sheet);
  dialog.addEventListener('pointermove', event => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = dialog.getBoundingClientRect();
    dialog.style.setProperty('--light-x', `${48 + (event.clientX - rect.x) / rect.width * 4}%`);
    dialog.style.setProperty('--light-y', `${47 + (event.clientY - rect.y) / rect.height * 6}%`);
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  sheet.append(close, tabs, header, content, footer); dialog.append(sheet);
  select('experience');
  const destroyAudio = createNotebookAudio(entry.element, dialog);

  return { navigation: entry.element, dialog, destroy() {
    opening?.cancel();
    tabMotion.forEach(animation => animation.cancel());
    resizeObserver.disconnect();
    destroyAudio();
    dialog.close(); dialog.remove(); entry.element.remove();
  } };
}
