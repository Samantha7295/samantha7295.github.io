import flowerUrl from '../assets/flower-varieties.png';
import { extractFlowerSprites } from '../effects/flower-sprites';
import { pixelArtwork, pixelMode } from '../theme/pixel-theme';

let blooms: Promise<string[]> | undefined;
let readyBlooms: string[] | undefined;

/** Use the pond's actual full-bloom lotus artwork, with its layered petals and shadows. */
function loadBlooms(): Promise<string[]> {
  if (!blooms) blooms = new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      const sprites = extractFlowerSprites(image, 3, 4).slice(6, 9);
      readyBlooms = sprites.map(sprite => (pixelMode ? pixelArtwork(sprite, 40, 'plant') : sprite).toDataURL());
      resolve(readyBlooms);
    };
    image.onerror = () => resolve([]);
    image.src = flowerUrl;
  });
  return blooms;
}

export function createNotebookFlowers(variant: number): HTMLImageElement[] {
  return [0, 1].map(offset => {
    const flower = document.createElement('img');
    flower.className = 'notebook-lotus';
    flower.alt = '';
    flower.setAttribute('aria-hidden', 'true');
    if (readyBlooms) flower.src = readyBlooms[(variant + offset) % 3];
    else void loadBlooms().then(sources => {
      const source = sources[(variant + offset) % 3];
      if (source) flower.src = source;
    });
    return flower;
  });
}

export function createNotebookBorderFlowers(variant: number): HTMLElement {
  const border = document.createElement('div');
  border.className = 'notebook-border-flowers';
  border.setAttribute('aria-hidden', 'true');
  border.inert = true;
  for (let i = 0; i < 4; i++) {
    const cluster = document.createElement('span');
    cluster.className = 'notebook-border-cluster';
    cluster.append(...createNotebookFlowers((variant + i) % 3));
    border.append(cluster);
  }
  return border;
}
