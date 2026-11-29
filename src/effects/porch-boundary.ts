export type PorchBoundary = { left: number; top: number; width: number; height: number; bottom: number[] };

/** Keep an entire circular plant outside the solid, pixel-stepped porch silhouette. */
export function keepOutsidePorch(x: number, y: number, radius: number, porch: PorchBoundary): { x: number; y: number } {
  const scaleX = porch.width / porch.bottom.length;
  let clearanceY = -Infinity;
  for (let column = 0; column < porch.bottom.length; column++) {
    const edge = porch.bottom[column];
    if (edge < 0) continue;
    const pixelX = porch.left + (column + .5) * scaleX;
    const distanceX = Math.max(0, Math.abs(pixelX - x) - scaleX / 2);
    if (distanceX > radius) continue;
    const arc = Math.sqrt(Math.max(0, radius * radius - distanceX * distanceX));
    clearanceY = Math.max(clearanceY, porch.top + edge * porch.height + arc);
  }
  if (y >= clearanceY || clearanceY === -Infinity) return { x, y };
  const leftExit = porch.left - radius - 2;
  return x - leftExit < clearanceY - y
    ? { x: leftExit, y }
    : { x, y: clearanceY + 2 };
}

/** Cache the artwork silhouette and layout; refresh only after a viewport resize. */
export function createPorchBoundary() {
  let cached: PorchBoundary | null | undefined;
  function measure(): PorchBoundary | null {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.dock-art');
    if (!canvas) return null;
    const context = canvas.getContext('2d');
    if (!context) return null;
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const bottom = Array<number>(canvas.width).fill(-1);
    for (let x = 0; x < canvas.width; x++) for (let y = canvas.height - 1; y >= 0; y--) {
      if (pixels[(y * canvas.width + x) * 4 + 3] < 220) continue;
      bottom[x] = (y + 1) / canvas.height;
      break;
    }
    const rect = canvas.getBoundingClientRect();
    return { left: rect.left, top: rect.top, width: rect.width, height: rect.height, bottom };
  }
  return {
    invalidate() { cached = undefined; },
    constrain(x: number, y: number, radius: number) {
      if (cached === undefined) cached = measure();
      return cached ? keepOutsidePorch(x, y, radius, cached) : { x, y };
    },
  };
}
