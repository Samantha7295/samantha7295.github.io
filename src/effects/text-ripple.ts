import { pixelMode } from '../theme/pixel-theme';
export type TextWave = { x: number; y: number; radius: number; strength: number };

/** Measure only when a wave starts; animate words without layout reads per frame. */
export function createTextRipple(root: HTMLElement) {
  const words = Array.from(root.querySelectorAll<HTMLElement>('.ripple-word'));
  let positions: { x: number; y: number }[] = [];
  const offsets = words.map(() => ({ x: 0, y: 0 }));
  let lastTime = 0;

  function measure(): void {
    positions = words.map((word, i) => {
      const rect = word.getBoundingClientRect();
      // Measure the resting position without snapping an ongoing ripple back to zero.
      return { x: rect.x + rect.width / 2 - (pixelMode ? Math.round(offsets[i].x) : offsets[i].x),
        y: rect.y + rect.height / 2 - (pixelMode ? Math.round(offsets[i].y) : offsets[i].y) };
    });
  }

  function update(waves: TextWave[], time = performance.now()): void {
    const delta = Math.min((time - lastTime) / 1000 || 1 / 60, .05);
    lastTime = time;
    const ease = 1 - Math.exp(-12 * delta);
    words.forEach((word, i) => {
      const position = positions[i];
      if (!position) return;
      let dx = 0;
      let dy = 0;
      for (const wave of waves) {
        const x = position.x - wave.x;
        const y = position.y - wave.y;
        const distance = Math.hypot(x, y);
        const offset = (distance - wave.radius) / 125;
        const displacement = Math.sin(offset * 1.4) * Math.exp(-offset * offset) * 3.5 * wave.strength;
        dx += x / Math.max(distance, 1) * displacement;
        dy += y / Math.max(distance, 1) * displacement;
      }
      const current = offsets[i];
      // Soft-limit overlapping waves and ease both their arrival and their release.
      current.x += (4 * Math.tanh(dx / 4) - current.x) * ease;
      current.y += (4 * Math.tanh(dy / 4) - current.y) * ease;
      if (Math.abs(current.x) < .001 && Math.abs(current.y) < .001) {
        current.x = 0; current.y = 0;
        word.style.transform = '';
      } else word.style.transform = `translate(${pixelMode ? Math.round(current.x) : current.x}px, ${pixelMode ? Math.round(current.y) : current.y}px)`;
    });
  }

  function reset(): void {
    words.forEach((word, i) => {
      offsets[i].x = 0; offsets[i].y = 0;
      word.style.transform = '';
    });
    lastTime = 0;
  }
  return { measure, update, reset, destroy: reset };
}
