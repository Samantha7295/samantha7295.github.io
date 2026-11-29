/** A chunky orange-and-cream fish sprite, shared by every notebook page. */
export function createNotebookFlourish(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'notebook-flourish';
  canvas.width = 24; canvas.height = 12;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  // Head at the lower left, forked tail at the upper right.
  const fish = [
    '........................',
    '........................',
    '..BB......BBBBBB........',
    '..BLB...BBLLOOOOBB......',
    '...BOBBBWWOOOPWWWBB.....',
    '....BOOWWWOPPWWWWWKB....',
    '....BOOOWOPWWWWWWWWB....',
    '...BOBBBOPPPPOOOOOB.....',
    '..BUB...BBBDDDDDDB......',
    '..BB......BDDBB.........',
    '........................',
    '........................',
  ];
  const colors: Record<string, string> = {
    B: '#bd643c', L: '#f49a58', O: '#f5822b',
    W: '#f8e2cb', P: '#eac4aa', U: '#ae522d',
    D: '#773a09', K: '#181a13',
  };
  fish.forEach((row, y) => Array.from(row).forEach((pixel, x) => {
    if (!colors[pixel]) return;
    ctx.fillStyle = colors[pixel];
    ctx.fillRect(x, y, 1, 1);
  }));
  return canvas;
}
