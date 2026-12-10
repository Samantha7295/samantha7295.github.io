import { pixelMode, sizeSceneCanvas } from '../theme/pixel-theme';
import { createTextRipple, type TextWave } from './text-ripple';
import { createFluidWake } from './fluid-wake';

type Parcel = {
  x: number; y: number; vx: number; vy: number;
  life: number; size: number; angle: number; star: boolean; phase: number;
};

/** Soft cursor-following glow with a fading, two-second dust trail. */
export function createPixelField(home: HTMLElement, notebook: HTMLDialogElement): { canvas: HTMLCanvasElement; destroy: () => void } {
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-field';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d');
  if (!context) return { canvas, destroy: () => canvas.remove() };
  const ctx = context;
  // A native modal sits above the document stacking layers. Its dust must live
  // inside that same top layer; reuse the existing particles rather than emit twice.
  const notebookDust = document.createElement('canvas');
  notebookDust.className = 'notebook-cursor-dust';
  notebookDust.setAttribute('aria-hidden', 'true');
  const notebookContext = notebookDust.getContext('2d');
  notebook.append(notebookDust);
  const textRipple = createTextRipple(home);
  const fluidWake = createFluidWake();
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const parcels: Parcel[] = [];
  const ripples: { x: number; y: number; age: number; reach: number }[] = [];
  let width = window.innerWidth;
  let height = window.innerHeight;
  let frame = 0;
  let lastTime = 0;
  let lastPointerTime = 0;
  let dustDistance = 0;
  const pointer = { x: width * 0.75, y: height * 0.55, active: false };
  const trailLifetime = 2;

  function resize(): void {
    width = window.innerWidth;
    height = window.innerHeight;
    sizeSceneCanvas(canvas, ctx);
    if (notebookContext) sizeSceneCanvas(notebookDust, notebookContext);
  }

  function move(event: PointerEvent): void {
    fluidWake.move(event.clientX, event.clientY);
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    const distance = Math.hypot(dx, dy);
    const elapsed = Math.max((event.timeStamp - lastPointerTime) / 1000, 0.008);
    if (pointer.active && !motion.matches && distance > 1) {
      const nx = -dy / distance;
      const ny = dx / distance;
      const speed = Math.min(distance / elapsed, 1200);
      // Accumulate actual travel so frequent pointer events cannot crowd the dust.
      const spacing = 24;
      for (let travel = spacing - dustDistance; travel <= distance; travel += spacing) {
        const fraction = travel / distance;
        const spread = (Math.random() - 0.5) * 38;
        const drift = (Math.random() - 0.5) * 14;
        parcels.push({
          x: pointer.x + dx * fraction + nx * spread,
          y: pointer.y + dy * fraction + ny * spread,
          vx: dx / distance * speed * 0.075 + nx * drift,
          vy: dy / distance * speed * 0.075 + ny * drift,
          life: 1,
          size: 0.8 + Math.random() * 1.3,
          angle: Math.atan2(dy, dx),
          star: Math.random() < 0.22,
          phase: Math.random() * Math.PI * 2,
        });
      }
      dustDistance = (dustDistance + distance) % spacing;
      if (parcels.length > 600) parcels.splice(0, parcels.length - 600);
    }
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    lastPointerTime = event.timeStamp;
  }

  function leave(): void { pointer.active = false; dustDistance = 0; }

  function click(event: MouseEvent): void {
    if (motion.matches) return;
    textRipple.measure();
    for (let wave = 0; wave < 3; wave++) {
      ripples.push({
        x: event.clientX, y: event.clientY, age: -wave * 0.28,
        reach: Math.hypot(Math.max(event.clientX, width - event.clientX),
          Math.max(event.clientY, height - event.clientY)),
      });
    }
    if (ripples.length > 24) ripples.splice(0, ripples.length - 24);
  }

  function draw(time: number): void {
    frame = 0;
    const delta = Math.min((time - lastTime) / 1000 || 0, 0.05);
    lastTime = time;
    for (let i = parcels.length - 1; i >= 0; i--) {
      parcels[i].life -= delta / trailLifetime;
      parcels[i].x += parcels[i].vx * delta;
      parcels[i].y += parcels[i].vy * delta;
      parcels[i].vx *= Math.exp(-2.4 * delta);
      parcels[i].vy *= Math.exp(-2.4 * delta);
      if (parcels[i].life <= 0) parcels.splice(i, 1);
    }
    ctx.clearRect(0, 0, width, height);
    notebookContext?.clearRect(0, 0, width, height);
    const radius = Math.min(width, height) * 0.34;
    fluidWake.draw(time, pointer.x, pointer.y, radius,
      pointer.active && !motion.matches, motion.matches, glow);
    const dust = notebook.open && notebookContext ? notebookContext : ctx;
    for (const parcel of parcels) {
      const shimmer = 0.7 + Math.sin(time * 0.006 + parcel.phase) * 0.3;
      const opacity = parcel.life * shimmer;
      dust.save();
      dust.translate(parcel.x, parcel.y);
      if (!pixelMode) dust.rotate(parcel.angle);
      dust.fillStyle = `rgba(255, 211, 102, ${opacity})`;
      dust.shadowColor = `rgba(255, 226, 140, ${opacity * 0.9})`;
      dust.shadowBlur = pixelMode ? 0 : 8;
      if (pixelMode) {
        const size = parcel.star ? 9 : 3;
        dust.fillStyle = Math.floor(parcel.life * 4) % 2 ? '#ffe494' : '#f3c45d';
        dust.fillRect(-size/2, -1.5, size, 3);
        if (parcel.star) dust.fillRect(-1.5, -size/2, 3, size);
        dust.restore();
        continue;
      }
      dust.beginPath();
      if (parcel.star) {
        // Four tapered points make a small, cartoon-like twinkle.
        const size = parcel.size * 2.4;
        for (let i = 0; i < 8; i++) {
          const angle = i * Math.PI / 4;
          const r = i % 2 === 0 ? size : size * 0.23;
          if (i === 0) dust.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
          else dust.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        dust.closePath();
      } else {
        dust.arc(0, 0, parcel.size, 0, Math.PI * 2);
      }
      dust.fill();
      dust.restore();
    }
    const textWaves: TextWave[] = [];
    for (let i = ripples.length - 1; i >= 0; i--) {
      const ripple = ripples[i];
      ripple.age += delta;
      if (ripple.age <= 0) continue;
      const progress = ripple.age / 2.2;
      if (progress >= 1) { ripples.splice(i, 1); continue; }
      const radius = progress * (ripple.reach + 150);
      const strength = Math.sin(Math.PI * progress) ** 0.7;
      textWaves.push({ x: ripple.x, y: ripple.y, radius, strength: strength * .55 });
      if (pixelMode) {
        ctx.strokeStyle = `rgba(175, 220, 208, ${strength * .18})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      const inner = Math.max(0, radius - 65);
      const outer = radius + 65;
      const wash = ctx.createRadialGradient(ripple.x, ripple.y, inner,
        ripple.x, ripple.y, outer);
      wash.addColorStop(0, 'rgba(136, 219, 255, 0)');
      wash.addColorStop(0.5, `rgba(136, 219, 255, ${strength * 0.08})`);
      wash.addColorStop(1, 'rgba(136, 219, 255, 0)');
      ctx.fillStyle = wash;
      ctx.fillRect(ripple.x - outer, ripple.y - outer, outer * 2, outer * 2);
    }
    textRipple.update(textWaves, time);
    if (!motion.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function glow(x: number, y: number, radius: number, opacity: number): void {
    // A wide Gaussian falloff has no visible circular boundary or slope breaks.
    radius *= 1.4;
    if (pixelMode) {
      for (let i = 4; i > 0; i--) {
        ctx.fillStyle = `rgba(23, 59, 84, ${Math.min(.07, opacity * .2)})`;
        ctx.beginPath(); ctx.arc(x, y, radius * i / 5, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    for (let i = 0; i <= 32; i++) {
      const position = i / 32;
      const falloff = (Math.exp(-position * position * 9) - Math.exp(-9)) / (1 - Math.exp(-9));
      gradient.addColorStop(position, `rgba(18, 65, 98, ${opacity * falloff})`);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function restart(): void {
    cancelAnimationFrame(frame);
    if (motion.matches) { parcels.length = 0; ripples.length = 0; textRipple.reset(); }
    lastTime = 0;
    if (!document.hidden) frame = requestAnimationFrame(draw);
  }

  resize();
  restart();
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('click', click);
  document.documentElement.addEventListener('pointerleave', leave);
  document.addEventListener('visibilitychange', restart);
  motion.addEventListener('change', restart);

  function onResize(): void { resize(); textRipple.measure(); restart(); }

  return {
    canvas,
    destroy() {
      cancelAnimationFrame(frame);
      textRipple.destroy();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('click', click);
      document.documentElement.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', restart);
      motion.removeEventListener('change', restart);
      notebookDust.remove();
      canvas.remove();
    },
  };
}
