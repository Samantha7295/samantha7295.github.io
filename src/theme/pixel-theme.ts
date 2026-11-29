export const pixelMode = new URLSearchParams(location.search).get('theme') !== 'painted';
export const pixelSize = 3;
document.documentElement.dataset.theme = pixelMode ? 'pixel' : 'painted';

/** All animated layers share a CSS-pixel grid; physics still uses viewport coordinates. */
export function sizeSceneCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, gridSize = pixelSize): void {
  const scale = pixelMode ? 1 / gridSize : Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.ceil(innerWidth * scale);
  canvas.height = Math.ceil(innerHeight * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = !pixelMode;
}

// A small original farming-game palette: cool water, green plants, warm timber and petals.
const palette = [
  '#173b54','#214e72','#2b648b','#377fa0','#499aaf','#68b1bc','#8bc8c6','#afdcd0','#d2e8cf',
  '#203a31','#304d35','#426b3f','#5a8548','#7da24e','#a3bb64','#c4ce7b','#e4dfa0',
  '#352f2b','#543c2d','#775135','#97623d','#b47a48','#ce985c','#e2b878','#f2d49a','#fff0c4',
  '#583747','#80505d','#a76678','#cb8292','#e5a1aa','#f6c4bc','#fae0c5',
  '#785a29','#a17a32','#d6a13e','#f3c45d','#ffe494','#fff5ce','#e2ede0',
].map(hex => [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]);

/** Quantize once at load time, retaining silhouettes and transparencies for sprite motion. */
export function pixelArtwork(source: HTMLImageElement | HTMLCanvasElement, targetWidth = 96, material: 'scene' | 'plant' | 'wood' = 'scene'): HTMLCanvasElement {
  const width = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const height = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(targetWidth, width);
  canvas.height = Math.max(1, Math.round(canvas.width * height / width));
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const colors = material === 'plant' ? palette.slice(9) : material === 'wood' ? palette.slice(17) : palette;
  for (let i = 0; i < pixels.data.length; i += 4) {
    if (pixels.data[i+3] < 96) { pixels.data[i+3] = 0; continue; }
    let best = colors[0], distance = Infinity;
    for (const color of colors) {
      const d = (pixels.data[i]-color[0])**2 + (pixels.data[i+1]-color[1])**2 + (pixels.data[i+2]-color[2])**2;
      if (d < distance) { best = color; distance = d; }
    }
    pixels.data[i] = best[0]; pixels.data[i+1] = best[1]; pixels.data[i+2] = best[2]; pixels.data[i+3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}
