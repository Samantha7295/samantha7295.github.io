import { createNotebookTexture } from './notebook-texture';
import { createPixelPorch } from './pixel-porch';
import { pixelMode } from '../theme/pixel-theme';
import dockUrl from '../assets/notebook-dock.png';

/** One clear entry point: an actual book on the dock, with live HTML cover lettering. */
export function createDockEntry(open: () => void) {
  const element = document.createElement('nav');
  element.className = 'dock-entry';
  element.setAttribute('aria-label', 'Sam’s notebook');
  const dock = pixelMode ? createPixelPorch() : document.createElement('img');
  if (dock instanceof HTMLImageElement) { dock.src = dockUrl; dock.alt = ''; }
  dock.className = 'dock-art';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'notebook-cover';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', 'Open Sam’s notebook: experience, hobbies, and contact me');
  const bookmarks = document.createElement('span');
  bookmarks.className = 'cover-bookmarks';
  bookmarks.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i++) bookmarks.append(document.createElement('i'));
  const title = document.createElement('span');
  title.className = 'cover-title';
  title.textContent = "sam’s notebook";
  const contents = document.createElement('span');
  contents.className = 'cover-contents';
  for (const label of ['experience', 'hobbies', 'contact me']) {
    const line = document.createElement('span');
    line.textContent = label;
    contents.append(line);
  }
  if (pixelMode) button.append(createNotebookTexture());
  button.append(bookmarks, title, contents);
  button.addEventListener('click', open);
  element.append(dock, button);
  return { element, button };
}
