import { notebookTabs, type NotebookTab } from '../data/profile';
import { createNotebookContent } from './notebook-content';
import { createDockEntry } from './dock-entry';
import { createNotebookFlourish } from './notebook-flourish';
import { createNotebookFlowers, createNotebookBorderFlowers } from './notebook-flowers';
import { captureNotebookPage, turnNotebookPage } from './page-turn';
import { fitExperienceSpecialization } from './fit-experience';
import { createContactPageDecor } from './contact-page-decor';
import { fitContactArrows } from './contact-arrow';

/** The dock notebook opens to three accessible, keyboard-navigable bookmarks. */
export function createNotebook() {
  const dialog = document.createElement('dialog');
  dialog.className = 'notebook-dialog';
  dialog.setAttribute('aria-labelledby', 'notebook-title');
  const sheet = document.createElement('div');
  sheet.className = 'notebook-sheet';
  let opening: Animation | undefined;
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
  let cancelTurn: (() => void) | undefined;
  let queuedTab: NotebookTab | undefined;

  function clearPageTurn(): void {
    cancelTurn?.();
    cancelTurn = undefined;
    queuedTab = undefined;
  }

  function snapshotPage(): HTMLElement {
    const border = sheet.querySelector<HTMLElement>('.notebook-border-flowers');
    return captureNotebookPage(sheet, [close, header, content, footer, ...(border ? [border] : [])]);
  }

  function select(id: NotebookTab): void {
    if (cancelTurn) { queuedTab = id; return; }
    if (currentTab === id) return;
    const backward = notebookTabs.findIndex(tab => tab.id === id) < notebookTabs.findIndex(tab => tab.id === currentTab);
    const animate = currentTab !== undefined && dialog.open && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const outgoing = animate ? snapshotPage() : undefined;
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
    content.replaceChildren(createNotebookContent(id));
    fitExperienceSpecialization(content);
    fitContactArrows(content);
    void document.fonts.ready.then(() => {
      if (currentTab === id) { fitExperienceSpecialization(content); fitContactArrows(content); }
    });
    content.scrollTop = 0;
    content.setAttribute('aria-labelledby', `notebook-tab-${id}`);
    for (const [key, button] of tabButtons) {
      button.setAttribute('aria-selected', String(key === id));
      button.tabIndex = key === id ? 0 : -1;
    }
    if (outgoing) {
      const incoming = snapshotPage();
      const stop = turnNotebookPage(sheet, backward ? incoming : outgoing,
        backward ? outgoing : incoming, backward, () => {
          cancelTurn = undefined;
          const next = queuedTab;
          queuedTab = undefined;
          if (next) select(next);
        });
      cancelTurn = stop;
    }
  }
  const entry = createDockEntry(() => {
    if (dialog.open) return;
    const origin = entry.button.getBoundingClientRect();
    dialog.showModal();
    fitExperienceSpecialization(content);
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
  dialog.addEventListener('close', clearPageTurn);
  const resizeObserver = new ResizeObserver(() => {
    // Keep captured page dimensions exact if the viewport changes mid-turn.
    if (cancelTurn) clearPageTurn();
    fitExperienceSpecialization(content);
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

  return { navigation: entry.element, dialog, destroy() {
    opening?.cancel();
    resizeObserver.disconnect();
    clearPageTurn();
    dialog.close(); dialog.remove(); entry.element.remove();
  } };
}
