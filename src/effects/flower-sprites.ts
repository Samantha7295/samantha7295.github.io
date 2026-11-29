export type SpriteRegion = { label: number; count: number; x0: number; y0: number; x1: number; y1: number };

/** Find complete silhouettes across the whole sheet, including artwork crossing grid lines. */
export function findSpriteRegions(pixels: Uint8ClampedArray, width: number, height: number, expected: number) {
  const labels = new Int32Array(width * height);
  const queue = new Int32Array(width * height);
  const regions: SpriteRegion[] = [];
  let label = 0;
  for (let start = 0; start < labels.length; start++) {
    if (labels[start] || pixels[start * 4 + 3] < 32) continue;
    label++;
    let head = 0, tail = 1;
    queue[0] = start; labels[start] = label;
    const region = { label, count: 0, x0: width, y0: height, x1: 0, y1: 0 };
    while (head < tail) {
      const index = queue[head++];
      const x = index % width, y = Math.floor(index / width);
      region.count++;
      region.x0 = Math.min(region.x0, x); region.x1 = Math.max(region.x1, x);
      region.y0 = Math.min(region.y0, y); region.y1 = Math.max(region.y1, y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const next = ny * width + nx;
        if (labels[next] || pixels[next * 4 + 3] < 32) continue;
        labels[next] = label; queue[tail++] = next;
      }
    }
    if (region.count > 128) regions.push(region);
  }
  regions.sort((a, b) => b.count - a.count);
  if (regions.length < expected) throw new Error(`Expected ${expected} separate flowers, found ${regions.length}`);
  return { labels, regions: regions.slice(0, expected) };
}

/** Isolate each flower, with transparent breathing room and its own antialiased edge. */
export function extractFlowerSprites(image: HTMLImageElement, columns: number, rows: number): HTMLCanvasElement[] {
  const source = document.createElement('canvas');
  source.width = image.naturalWidth; source.height = image.naturalHeight;
  const ctx = source.getContext('2d')!;
  ctx.drawImage(image, 0, 0);
  const width = source.width, height = source.height;
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const { labels, regions } = findSpriteRegions(pixels, width, height, columns * rows);
  regions.sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1));
  const ordered: SpriteRegion[] = [];
  for (let row = 0; row < rows; row++) {
    ordered.push(...regions.slice(row * columns, (row + 1) * columns).sort((a, b) => (a.x0 + a.x1) - (b.x0 + b.x1)));
  }
  return ordered.map(region => {
    const padding = 4;
    const sprite = document.createElement('canvas');
    sprite.width = region.x1 - region.x0 + 1 + padding * 2;
    sprite.height = region.y1 - region.y0 + 1 + padding * 2;
    const context = sprite.getContext('2d')!;
    const output = context.createImageData(sprite.width, sprite.height);
    for (let y = 0; y < sprite.height; y++) for (let x = 0; x < sprite.width; x++) {
      const sx = region.x0 + x - padding, sy = region.y0 + y - padding;
      if (sx < 0 || sy < 0 || sx >= width || sy >= height) continue;
      const index = sy * width + sx;
      if (!pixels[index * 4 + 3]) continue;
      let belongs = labels[index] === region.label;
      // Keep soft fringes only beside this flower, never another flower or loose debris.
      if (!belongs && labels[index] === 0) {
        for (let dy = -2; dy <= 2 && !belongs; dy++) for (let dx = -2; dx <= 2; dx++) {
          const nx = sx + dx, ny = sy + dy;
          if (nx >= 0 && ny >= 0 && nx < width && ny < height && labels[ny * width + nx] === region.label) { belongs = true; break; }
        }
      }
      if (!belongs) continue;
      output.data.set(pixels.subarray(index * 4, index * 4 + 4), (y * sprite.width + x) * 4);
    }
    context.putImageData(output, 0, 0);
    return sprite;
  });
}
