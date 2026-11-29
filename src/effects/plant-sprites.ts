/** Split a transparent grid into tightly cropped, reusable sprites. */
export function splitPlantSprites(image: HTMLImageElement, columns: number, rows: number): HTMLCanvasElement[] {
  const width = Math.floor(image.naturalWidth / columns);
  const height = Math.floor(image.naturalHeight / rows);
  return Array.from({ length: columns * rows }, (_, i) => {
    const cell = document.createElement('canvas');
    cell.width = width; cell.height = height;
    const ctx = cell.getContext('2d')!;
    ctx.drawImage(image, i % columns * width, Math.floor(i / columns) * height, width, height, 0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let x0 = width, y0 = height, x1 = -1, y1 = -1;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] < 30) continue;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y);
      x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    if (x1 < x0) return cell;
    const trimmed = document.createElement('canvas');
    trimmed.width = x1 - x0 + 1; trimmed.height = y1 - y0 + 1;
    trimmed.getContext('2d')!.drawImage(cell, x0, y0, trimmed.width, trimmed.height, 0, 0, trimmed.width, trimmed.height);
    return trimmed;
  });
}
