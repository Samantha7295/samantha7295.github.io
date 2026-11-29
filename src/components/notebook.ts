import { notebookTabs, type NotebookTab } from '../data/profile';
import { createNotebookContent } from './notebook-content';
import { createDockEntry } from './dock-entry';
import { createNotebookFlourish } from './notebook-flourish';
import { createNotebookFlowers, createNotebookBorderFlowers } from './notebook-flowers';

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
  let pageTurn: Animation | undefined;
  let turningPage: HTMLElement | undefined;
  let turnStage: HTMLElement | undefined;

  function clearPageTurn(): void {
    pageTurn?.cancel();
    pageTurn = undefined;
    turnStage?.remove();
    turnStage = undefined;
    turningPage = undefined;
  }

  function snapshotPage(): HTMLElement {
    const page = document.createElement('div');
    page.className = 'notebook-turning-page';
    page.setAttribute('aria-hidden', 'true');
    page.inert = true;
    for (const element of [header, content, footer, sheet.querySelector('.notebook-border-flowers')]) {
      if (!element) continue;
      const clone = element.cloneNode(true) as HTMLElement;
      if (element instanceof HTMLCanvasElement && clone instanceof HTMLCanvasElement) {
        clone.getContext('2d')?.drawImage(element, 0, 0);
      }
      const sourceCanvases = element.querySelectorAll('canvas');
      clone.querySelectorAll('canvas').forEach((canvas, index) => {
        canvas.getContext('2d')?.drawImage(sourceCanvases[index], 0, 0);
      });
      clone.removeAttribute('id');
      clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      page.append(clone);
    }
    return page;
  }

  function select(id: NotebookTab): void {
    if (currentTab === id) return;
    clearPageTurn();
    const backward = notebookTabs.findIndex(tab => tab.id === id) < notebookTabs.findIndex(tab => tab.id === currentTab);
    const animate = currentTab !== undefined && dialog.open && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animate) {
      turnStage = document.createElement('div');
      turnStage.className = 'notebook-turn-stage';
      turnStage.setAttribute('aria-hidden', 'true');
      turnStage.inert = true;
      // Match the actual page padding even when responsive styles change it.
      turnStage.style.padding = getComputedStyle(sheet).padding;
      turningPage = snapshotPage();
      turnStage.append(turningPage);
      sheet.append(turnStage);
    }
    const selected = notebookTabs.find(tab => tab.id === id)!;
    currentTab = id;
    title.textContent = selected.label;
    const variant = notebookTabs.findIndex(tab => tab.id === id);
    flowers.replaceChildren(...createNotebookFlowers(variant));
    flowers.dataset.page = id;
    sheet.querySelector('.notebook-border-flowers')?.remove();
    sheet.append(createNotebookBorderFlowers(variant));
    content.replaceChildren(createNotebookContent(id));
    if (turningPage && turnStage) {
      if (backward) {
        // Keep the outgoing page beneath the previous page as it folds back down.
        turningPage = snapshotPage();
        turnStage.append(turningPage);
      }
      turningPage.style.transformOrigin = 'left center';
      const frames = [
        { transform: 'rotateY(0deg)', filter: 'brightness(1)' },
        { transform: 'rotateY(-45deg)', filter: 'brightness(.96)', offset: .55 },
        { transform: 'rotateY(-95deg)', filter: 'brightness(.88)' },
      ];
      pageTurn = turningPage.animate(backward ? frames.reverse().map(({ offset: _offset, ...frame }) => frame) : frames, { duration: 850, easing: 'cubic-bezier(.35,0,.25,1)', fill: 'forwards' });
      pageTurn.onfinish = clearPageTurn;
    }
    content.setAttribute('aria-labelledby', `notebook-tab-${id}`);
    for (const [key, button] of tabButtons) {
      button.setAttribute('aria-selected', String(key === id));
      button.tabIndex = key === id ? 0 : -1;
    }
  }
  const entry = createDockEntry(() => {
    if (dialog.open) return;
    const origin = entry.button.getBoundingClientRect();
    dialog.showModal();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const target = dialog.getBoundingClientRect();
      const x = origin.x + origin.width / 2 - target.x - target.width / 2;
      const y = origin.y + origin.height / 2 - target.y - target.height / 2;
      opening?.cancel();
      opening = dialog.animate([
        { transform: `translate(${x}px, ${y}px) scale(.22) rotate(8deg)`, opacity: .1 },
        { transform: 'translate(0, 0) scale(1) rotate(0)', opacity: 1 },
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
    clearPageTurn();
    dialog.close(); dialog.remove(); entry.element.remove();
  } };
}
