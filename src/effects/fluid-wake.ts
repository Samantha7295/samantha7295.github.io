type Sample = { x: number; y: number; time: number };
type Glow = (x: number, y: number, radius: number, opacity: number) => void;

/** A tapered density field along the actual pointer path, without rotating shapes. */
export function createFluidWake() {
  const history: Sample[] = [];
  let speed = 0;
  let acceleration = 0;

  function move(x: number, y: number): void {
    const time = performance.now();
    const previous = history.at(-1);
    if (previous) {
      const dt = Math.max((time - previous.time) / 1000, 0.008);
      const nextSpeed = Math.min(Math.hypot(x - previous.x, y - previous.y) / dt, 2400);
      acceleration += (Math.min(Math.abs(nextSpeed - speed) / dt, 12000) - acceleration) * 0.3;
      speed += (nextSpeed - speed) * 0.55;
    }
    history.push({ x, y, time });
    while (history.length > 180 || (history[0] && time - history[0].time > 500)) history.shift();
  }

  function draw(time: number, x: number, y: number, radius: number, active: boolean,
    reducedMotion: boolean, glow: Glow): void {
    const latest = history.at(-1);
    const idle = latest ? Math.max(0, time - latest.time) : 1000;
    const energy = reducedMotion ? 0 : Math.min(speed / 1400, 1) * Math.exp(-idle / 160);
    const burst = reducedMotion ? 0 : acceleration / 12000 * Math.exp(-idle / 120);
    // The head stays attached to the cursor. Acceleration briefly broadens it.
    glow(x, y, radius * (0.68 - energy * 0.16 + burst * 0.08), active ? 0.23 : 0.075);
    if (!latest || reducedMotion || energy < 0.005) return;
    const duration = 100 + energy * 160;
    let index = history.length - 1;
    for (let i = 1; i <= 20; i++) {
      const fraction = i / 20;
      const sampleTime = time - fraction * duration;
      while (index > 0 && history[index].time > sampleTime) index--;
      const a = history[index];
      const b = history[Math.min(index + 1, history.length - 1)];
      if (sampleTime < a.time) continue;
      const blend = Math.min(1, Math.max(0, (sampleTime - a.time) / Math.max(b.time - a.time, 1)));
      // Small overlapping kernels merge into a continuous, curved teardrop wake.
      glow(a.x + (b.x - a.x) * blend, a.y + (b.y - a.y) * blend,
        radius * (0.48 * (1 - fraction) + 0.04),
        0.034 * energy * (1 - fraction) ** 0.7);
    }
  }

  return { move, draw };
}
