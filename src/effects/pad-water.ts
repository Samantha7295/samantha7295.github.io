import { pixelMode } from '../theme/pixel-theme';
type Drop = { x: number; y: number; vx: number; vy: number; radius: number; age: number; wait: number; alive: boolean };
type Runoff = { x: number; y: number; age: number };

/** Surface-tension approximation: pinned small beads, rolling larger beads, conserved merge area. */
export function createPadWater(sprite: HTMLCanvasElement, seed: number) {
  const canvas = document.createElement('canvas');
  canvas.width = pixelMode ? sprite.width : 320;
  canvas.height = Math.round(canvas.width * sprite.height / sprite.width);
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = !pixelMode;
  ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
  const mask = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const runoff: Runoff[] = [];
  const inside = (x: number, y: number) => {
    const px = Math.floor(x * canvas.width), py = Math.floor(y * canvas.height);
    return px >= 0 && py >= 0 && px < canvas.width && py < canvas.height && mask[(py * canvas.width + px) * 4 + 3] > 160;
  };
  const drops: Drop[] = Array.from({ length: 5 }, (_, i) => ({
    x: .5, y: .5, vx: 0, vy: 0, radius: .014 + i % 3 * .004,
    age: 0, wait: i * 4 + seed % 5, alive: false,
  }));
  function emerge(drop: Drop, time: number): void {
    for (let attempt = 0; attempt < 20; attempt++) {
      const angle = seed * 1.7 + time * .6 + attempt * 2.399;
      const x = .5 + Math.cos(angle) * .36, y = .5 + Math.sin(angle) * .35;
      if (!inside(x, y)) continue;
      drop.x = x; drop.y = y; drop.vx = 0; drop.vy = 0;
      drop.radius = .014 + ((seed + attempt) % 4) * .003;
      drop.age = 0; drop.alive = true;
      return;
    }
    drop.wait = 2;
  }
  function release(drop: Drop): void {
    runoff.push({ x: drop.x, y: drop.y, age: 0 });
    drop.alive = false; drop.wait = 18 + seed % 9;
  }
  drops.slice(0, 2).forEach((drop, i) => { emerge(drop, seed + i); drop.age = 1; });
  function update(delta: number, time: number, tilt: { x: number; y: number }, energy: number, reducedMotion: boolean): HTMLCanvasElement {
    if (!reducedMotion) {
      for (const ring of runoff) ring.age += delta;
      while (runoff.length && runoff[0].age > 1.5) runoff.shift();
      for (const drop of drops) {
        if (!drop.alive) {
          drop.wait -= delta * (1 + energy * 1.5);
          if (drop.wait <= 0) emerge(drop, time);
          continue;
        }
        drop.age += delta;
        const forceX = tilt.x * .025 + Math.sin(time * .15 + seed) * .0015;
        const forceY = tilt.y * .025 + .003 + Math.max(0, drop.age - 45) * .0003;
        // Contact-angle hysteresis pins small drops until a passing wave dislodges them.
        const threshold = .005 * (.014 / drop.radius);
        const magnitude = Math.hypot(forceX, forceY);
        if (magnitude > threshold) {
          drop.vx += forceX * delta; drop.vy += forceY * delta;
        }
        drop.vx *= Math.exp(-2.1 * delta); drop.vy *= Math.exp(-2.1 * delta);
        drop.x += drop.vx * delta; drop.y += drop.vy * delta;
        if (!inside(drop.x, drop.y)) release(drop);
      }
      for (let i = 0; i < drops.length; i++) for (let j = i + 1; j < drops.length; j++) {
        const a = drops[i], b = drops[j];
        if (!a.alive || !b.alive || Math.hypot(a.x - b.x, a.y - b.y) > (a.radius + b.radius) * .85) continue;
        const ma = a.radius ** 2, mb = b.radius ** 2, mass = ma + mb;
        a.x = (a.x * ma + b.x * mb) / mass; a.y = (a.y * ma + b.y * mb) / mass;
        a.vx = (a.vx * ma + b.vx * mb) / mass; a.vy = (a.vy * ma + b.vy * mb) / mass;
        a.radius = Math.sqrt(mass);
        b.alive = false; b.wait = 20;
      }
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.globalCompositeOperation = 'source-atop';
    for (const drop of drops) {
      if (!drop.alive) continue;
      const growth = Math.min(drop.age / 2.5, 1);
      const radius = drop.radius * canvas.width * Math.sin(growth * Math.PI / 2);
      if (radius < .1) continue;
      const x = drop.x * canvas.width, y = drop.y * canvas.height;
      const stretch = Math.min(Math.hypot(drop.vx, drop.vy) * 6, .25);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(drop.vy, drop.vx));
      ctx.scale(1 + stretch, 1 - stretch * .4);
      const lens = ctx.createRadialGradient(-radius * .3, -radius * .3, 0, 0, 0, radius);
      lens.addColorStop(0, 'rgba(235,253,231,.26)');
      lens.addColorStop(.5, 'rgba(205,235,213,.06)');
      lens.addColorStop(.85, 'rgba(18,60,49,.25)');
      lens.addColorStop(1, 'rgba(221,250,229,.4)');
      ctx.fillStyle = lens; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(251,255,239,.45)'; ctx.lineWidth = .65;
      ctx.beginPath(); ctx.arc(-radius * .1, -radius * .1, radius * .65, 3.6, 4.8); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    return canvas;
  }
  return { update, runoff };
}
