import { pageCurve } from './page-curve';

/** Put the real binding silhouette in the same depth stack as the paper. */
function captureBinding(sheet: HTMLElement): { element: HTMLElement; extent: number } {
  const style = getComputedStyle(sheet, '::before');
  const element = document.createElement('div');
  element.className = 'notebook-binding-occluder';
  for (const property of ['left', 'top', 'width', 'height', 'box-sizing', 'background',
    'border-left', 'border-right', 'box-shadow']) {
    element.style.setProperty(property, style.getPropertyValue(property));
  }
  // Include the small outward flex and the page's own paper thickness.
  return { element, extent: Math.max(0, -parseFloat(style.left) || 0) + 3 };
}

/** Clone the actual page, including canvas artwork and the current scroll position. */
function copyArtwork(source: HTMLElement): HTMLElement {
  const clone = source.cloneNode(true) as HTMLElement;
  const originals = source.querySelectorAll('canvas');
  clone.querySelectorAll('canvas').forEach((canvas, index) => {
    canvas.getContext('2d')?.drawImage(originals[index], 0, 0);
  });
  clone.removeAttribute('id');
  clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  clone.querySelectorAll('[aria-labelledby], [aria-controls]').forEach(node => {
    node.removeAttribute('aria-labelledby'); node.removeAttribute('aria-controls');
  });
  return clone;
}

/** Bookmarks stay on the cover plane; lifted paper can occlude them naturally. */
function captureBookmarks(sheet: HTMLElement): HTMLElement | undefined {
  const tabs = sheet.querySelector<HTMLElement>(':scope > .notebook-tabs');
  if (!tabs) return;
  const sheetRect = sheet.getBoundingClientRect();
  const rect = tabs.getBoundingClientRect();
  const clone = copyArtwork(tabs);
  clone.classList.add('notebook-turn-bookmarks');
  clone.style.inset = 'auto';
  clone.style.left = `${rect.left - sheetRect.left - sheet.clientLeft}px`;
  clone.style.top = `${rect.top - sheetRect.top - sheet.clientTop}px`;
  clone.style.width = `${rect.width}px`;
  clone.style.height = `${rect.height}px`;
  clone.style.zIndex = '1000';
  return clone;
}

export function captureNotebookPage(sheet: HTMLElement, elements: HTMLElement[]): HTMLElement {
  const page = document.createElement('div');
  page.className = 'notebook-page-snapshot';
  const rect = sheet.getBoundingClientRect();
  page.style.width = `${sheet.clientWidth}px`;
  page.style.height = `${sheet.clientHeight}px`;
  page.style.background = getComputedStyle(sheet).background;
  page.style.backgroundColor = '#fff0c4';
  for (const original of elements) {
    const bounds = original.getBoundingClientRect();
    const clone = copyArtwork(original);
    clone.style.position = 'absolute';
    clone.style.inset = 'auto';
    clone.style.left = `${bounds.left - rect.left - sheet.clientLeft}px`;
    clone.style.top = `${bounds.top - rect.top - sheet.clientTop}px`;
    clone.style.width = `${bounds.width}px`;
    clone.style.height = `${bounds.height}px`;
    clone.style.margin = '0';
    page.append(clone);
    clone.scrollTop = original.scrollTop;
    // Detached elements cannot retain scrollTop until mounted; preserve it for each strip.
    if (original.scrollTop) clone.dataset.snapshotScroll = String(original.scrollTop);
  }
  return page;
}

/** A connected 3D paper mesh made of narrow DOM strips, never a faded screenshot. */
export function turnNotebookPage(sheet: HTMLElement, page: HTMLElement, beneath: HTMLElement, backward: boolean, done: () => void): () => void {
  const stage = document.createElement('div');
  stage.className = 'notebook-turn-stage';
  stage.setAttribute('aria-hidden', 'true');
  stage.inert = true;
  beneath.classList.add('notebook-page-base');
  stage.append(beneath);
  const binding = captureBinding(sheet);
  stage.append(binding.element);
  const bookmarks = captureBookmarks(sheet);
  if (bookmarks) stage.append(bookmarks);
  const shadow = document.createElement('div');
  shadow.className = 'notebook-turn-shadow';
  stage.append(shadow);
  const count = 64;
  const width = sheet.clientWidth;
  const stripWidth = width / count;
  const strips: HTMLElement[] = [];
  const shades: HTMLElement[] = [];
  for (let index = 0; index < count; index++) {
    const strip = document.createElement('div');
    strip.className = 'notebook-page-strip';
    strip.style.width = `${stripWidth + .65}px`;
    const face = document.createElement('div');
    face.className = 'notebook-page-front';
    const artwork = copyArtwork(page);
    artwork.style.left = `${-index * stripWidth}px`;
    face.append(artwork);
    const back = document.createElement('div');
    back.className = 'notebook-page-back';
    const shade = document.createElement('div');
    shade.className = 'notebook-page-shade';
    face.append(shade);
    strip.append(face, back);
    strips.push(strip); shades.push(shade);
    stage.append(strip);
  }
  sheet.append(stage);
  stage.querySelectorAll<HTMLElement>('[data-snapshot-scroll]').forEach(node => {
    node.scrollTop = Number(node.dataset.snapshotScroll);
  });
  sheet.classList.add('is-page-turning');
  let frame = 0;
  let start: number | undefined;
  let cancelled = false;
  const duration = 1800;

  function render(time: number): void {
    if (cancelled) return;
    start ??= time;
    const elapsed = Math.min(1, (time - start) / duration);
    // Smooth acceleration and deceleration, with no opacity crossfade.
    const eased = elapsed * elapsed * (3 - 2 * elapsed);
    const progress = backward ? 1 - eased : eased;
    const curve = pageCurve(progress, width, count, binding.extent);
    curve.forEach(({ x, z, angle, length, depth }, index) => {
      strips[index].style.transform = `translate3d(${x}px,0,${z}px) rotateY(${-angle}rad) scaleX(${length / stripWidth})`;
      // Depth-sort opaque faces against the incoming page, including the return
      // behind the spine. A negative-depth sheet is physically hidden by paper.
      strips[index].style.zIndex = String(1001 + Math.round(depth * 20));
      shades[index].style.opacity = String(Math.sin(angle) ** 2 * .18);
    });
    shadow.style.opacity = String(Math.sin(Math.PI * progress) * .3);
    shadow.style.transform = `scaleX(${Math.max(.05, 1 - progress * .8)})`;
    const flex = Math.sin(Math.PI * progress);
    sheet.style.setProperty('--binding-flex', String(flex));
    binding.element.style.transform = `translateX(${-2 * flex}px)`;
    binding.element.style.filter = `brightness(${1 + flex * .12})`;
    if (elapsed < 1) frame = requestAnimationFrame(render);
    else { cancel(); done(); }
  }

  function cancel(): void {
    cancelled = true;
    cancelAnimationFrame(frame);
    stage.remove();
    sheet.classList.remove('is-page-turning');
    sheet.style.removeProperty('--binding-flex');
  }
  // Initialize before the browser paints the newly selected page beneath it.
  render(performance.now());
  return cancel;
}
