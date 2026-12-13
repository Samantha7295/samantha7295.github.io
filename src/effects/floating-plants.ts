import { dampedMotion } from './damped-motion';
import { createPixelPlantRenderer } from './pixel-plant-renderer';
import { resolvePlantCollisions, type PlantBody } from './plant-collisions';
import { createPorchBoundary } from './porch-boundary';
import { pixelMode, pixelSize, sizeSceneCanvas, pixelArtwork } from '../theme/pixel-theme';
import spriteUrl from '../assets/pad-varieties.png';
import originalSpriteUrl from '../assets/pond-botanicals.png';
import flowerUrl from '../assets/flower-varieties.png';
import { splitPlantSprites } from './plant-sprites';
import { extractFlowerSprites } from './flower-sprites';
import { flowerLife, drawFlower } from './flower-life';
import { drawWaterDetails, drawPlantWake } from './water-details';
import { createPadWater } from './pad-water';

// Positions are in the painting's top-down coordinate system, not viewport pixels.
const layout = [
  { u: .77, v: .12, size: .14, sprite: 1, angle: .25 },
  { u: .94, v: .40, size: .12, sprite: 2, angle: .1 },
  { u: .82, v: .64, size: .18, sprite: 3, angle: .5 },
  { u: .91, v: .76, size: .19, sprite: 4, angle: -.2 },
  { u: .69, v: .84, size: .14, sprite: 0, angle: -.8 },
  { u: .10, v: .82, size: .20, sprite: 4, angle: .3 },
  { u: .04, v: .65, size: .12, sprite: 0, angle: .8 },
  { u: .13, v: .02, size: .13, sprite: 0, angle: .1 },
];
type Wave = { x: number; y: number; born: number };

/** Rigid floating sprites: water forces move each plant without warping its pixels. */
export function createFloatingPlants() {
  const canvas = document.createElement('canvas');
  canvas.className = 'floating-plants';
  canvas.setAttribute('aria-hidden', 'true');
  const spritesCanvas = document.createElement('canvas');
  spritesCanvas.className = 'floating-plants';
  spritesCanvas.setAttribute('aria-hidden', 'true');
  const spritesContext = spritesCanvas.getContext('2d');
  const pixelRenderer = createPixelPlantRenderer();
  const waterBodies = new Float32Array(12 * 4);
  const ctx = canvas.getContext('2d');
  if (!ctx || !spritesContext) return { canvas, spritesCanvas, waterBodies, destroy: () => { canvas.remove(); spritesCanvas.remove(); } };
  const context = ctx;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const image = new Image();
  const originalImage = new Image();
  const flowerImage = new Image();
  const stages: HTMLCanvasElement[][] = [];
  const padWater = new Map<number, ReturnType<typeof createPadWater>>();
  // Index 6 is the original round pad; the pointed leaf (index 5) is intentionally unused.
  const leafVariants = [1, 2, 3, 6, 6, 4, 2, 0];
  const porch = createPorchBoundary();
  const started = performance.now();
  const sprites: HTMLCanvasElement[] = [];
  const plants = layout.map((plant) => ({ ...plant, x: 0, y: 0, restX: 0, restY: 0, vx: 0, vy: 0, turn: 0, spin: 0, renderX: null as number | null, renderY: null as number | null, renderVX: 0, renderVY: 0, forceX: 0, forceY: 0 }));
  type Placement = PlantBody & {
    plant: typeof plants[number]; i: number; size: number; angle: number; flowerOnly: boolean;
    sprite: HTMLCanvasElement; life: ReturnType<typeof flowerLife> | null;
    water: { x: number; y: number }; startX: number; startY: number;
  };
  const waves: Wave[] = [];
  const wakes: Wave[] = [];
  let frame = 0;
  let lastTime = 0;
  let lastMove = 0;
  let disposed = false;

  function resize(): void {
    sizeSceneCanvas(canvas, context, pixelSize * 0.8);
    const scale = Math.min(devicePixelRatio || 1, 2);
    spritesCanvas.width = Math.ceil(innerWidth * scale); spritesCanvas.height = Math.ceil(innerHeight * scale);
    spritesContext!.setTransform(scale,0,0,scale,0,0);
    pixelRenderer.reset();
    porch.invalidate();
    plants.forEach(plant => {
      plant.x = 0; plant.y = 0; plant.restX = 0; plant.restY = 0;
      plant.vx = 0; plant.vy = 0; plant.renderX = null; plant.renderY = null;
      plant.renderVX = 0; plant.renderVY = 0; plant.forceX = 0; plant.forceY = 0;
    });
  }
  function force(x: number, y: number, now: number): { x: number; y: number } {
    let fx = 0;
    let fy = 0;
    const unit = Math.min(innerWidth, innerHeight);
    for (const wave of waves) {
      const age = (now - wave.born) / 1000;
      if (age < 0 || age > 3.5) continue;
      const dx = x - wave.x * innerWidth;
      const dy = y - wave.y * innerHeight;
      const distance = Math.hypot(dx, dy);
      const front = distance / unit - age * .48;
      // The travelling crest carries a small outward impulse, followed by gentle rocking.
      // A purely alternating force cancels out before the floating body can drift.
      const envelope = Math.exp(-front * front / .008) * Math.exp(-age * .65);
      const onset = Math.min(1, age / .15);
      const strength = (105 + Math.sin(front * 65) * 140) * envelope * onset;
      fx += dx / Math.max(1, distance) * strength;
      fy += dy / Math.max(1, distance) * strength;
    }
    for (const wake of wakes) {
      const age = (now - wake.born) / 1000;
      if (age > 1.6) continue;
      const dx = x - wake.x * innerWidth;
      const dy = y - wake.y * innerHeight;
      const distance = Math.hypot(dx, dy);
      const strength = Math.exp(-distance * distance / (unit * unit * .012)) * Math.exp(-age * 2) * 180;
      fx += dx / Math.max(1, distance) * strength;
      fy += dy / Math.max(1, distance) * strength;
    }
    return { x: fx, y: fy };
  }
  function draw(now: number): void {
    frame = 0;
    if (disposed || !sprites.length || document.hidden) return;
    const delta = Math.min((now - lastTime) / 1000 || 0, .04);
    lastTime = now;
    const time = motion.matches ? 0 : now / 1000;
    const width = Math.max(innerWidth, innerHeight * 16 / 9);
    const height = width * 9 / 16;
    const left = (innerWidth - width) / 2;
    const top = (innerHeight - height) / 2;
    const narrow = innerWidth / innerHeight < 1.25;
    context.clearRect(0, 0, innerWidth, innerHeight);
    spritesContext!.clearRect(0, 0, innerWidth, innerHeight);
    drawWaterDetails(context, now, innerWidth, innerHeight, motion.matches);
    waterBodies.fill(0);
    const placements: Placement[] = [];
    plants.forEach((plant, i) => {
      const flowering = [1, 2, 4, 5].includes(plant.sprite);
      const life = flowering ? flowerLife((now - started) / 1000, i, motion.matches) : null;
      if (life && !life.visible) {
        plant.x = 0; plant.y = 0; plant.restX = 0; plant.restY = 0;
        plant.vx = 0; plant.vy = 0; plant.spin = 0;
        return;
      }
      // Keep the edge clusters in view when the water painting is cropped on phones.
      let anchorX = narrow
        ? innerWidth * (plant.u > .6 ? .68 + (plant.u - .6) * .8 : plant.u * .9)
        : left + plant.u * width;
      let anchorY = narrow ? plant.v * innerHeight : top + plant.v * height;
      const size = plant.size * (narrow ? innerWidth * 1.25 : width);
      // Keep settled blossoms complete; only their deliberate arrival/departure crosses an edge.
      if (flowering) {
        const inset = size * .55 + (flowering ? 24 : 12);
        anchorX = Math.max(inset, Math.min(innerWidth - inset, anchorX));
        if (flowering) anchorY = Math.max(inset, Math.min(innerHeight - inset, anchorY));
      }
      const sprite = sprites[leafVariants[i]];
      const radius = size * Math.max(1, sprite.height / sprite.width) * .53 + 10;
      anchorX += plant.restX; anchorY += plant.restY;
      const safeAnchor = porch.constrain(anchorX, anchorY, radius);
      plant.restX += safeAnchor.x - anchorX; plant.restY += safeAnchor.y - anchorY;
      anchorX = safeAnchor.x; anchorY = safeAnchor.y;
      if (life) {
        // The whole flower-bearing pad rides the current beyond the nearest edge.
        // It re-enters from that edge only after a long, quiet absence.
        const edge = plant.u < .5 ? -size * 1.5 - 100 : innerWidth + size * 1.5 + 100;
        const passage = life.arrival + life.departure;
        anchorX += (edge - anchorX) * passage;
        anchorY += size * .45 * life.departure - size * .2 * life.arrival;
      }
      const water = motion.matches ? { x: 0, y: 0 } : force(anchorX + plant.x, anchorY + plant.y, now);
      if (motion.matches) { plant.x = 0; plant.y = 0; plant.turn = 0; }
      else {
        // Water accelerates the pad gradually; small integration steps keep drag consistent.
        const forceFollow = 1 - Math.exp(-delta / .18);
        plant.forceX += (water.x - plant.forceX) * forceFollow;
        plant.forceY += (water.y - plant.forceY) * forceFollow;
        const steps = Math.max(1, Math.ceil(delta / (1 / 120)));
        const step = delta / steps;
        for (let n = 0; n < steps; n++) {
          plant.vx += (plant.forceX - plant.x * 2.6 - plant.vx * 4.6) * step;
          plant.vy += (plant.forceY - plant.y * 2.6 - plant.vy * 4.6) * step;
          plant.x += plant.vx * step; plant.y += plant.vy * step;
          plant.spin += ((plant.forceX * .0008 - plant.forceY * .0005) - plant.turn * 5 - plant.spin * 5) * step;
          plant.turn += plant.spin * step;
        }
      }
      const bobX = motion.matches ? 0 : Math.sin(time * .42 + i * 1.7) * 1.5;
      const bobY = motion.matches ? 0 : Math.cos(time * .51 + i * 2) * 1.2;
      const angle = plant.angle + plant.turn + (motion.matches ? 0 : Math.sin(time * .32 + i) * .025);
      const flowerOnly = plant.sprite === 2 || plant.sprite === 5;
      const desiredX = anchorX + plant.x + bobX, desiredY = anchorY + plant.y + bobY;
      const safe = porch.constrain(desiredX, desiredY, radius);
      const x = safe.x, y = safe.y;
      // Remove velocity into the edge, allowing motion along it instead of clipping underneath.
      if (x !== desiredX) { plant.restX += x - desiredX; plant.vx = Math.min(0, plant.vx) * .4; }
      if (y !== desiredY) { plant.restY += y - desiredY; plant.vy = Math.max(0, plant.vy) * .4; }
      const collisionRadius = size * Math.max(1, sprite.height / sprite.width) * (flowerOnly ? .4 * (life?.growth ?? 1) : .46);
      placements.push({ plant, i, size, angle, flowerOnly, sprite, life, water,
        x, y, startX: x, startY: y, radius: collisionRadius, boundaryRadius: radius,
        mass: Math.max(1, collisionRadius * collisionRadius), vx: plant.vx, vy: plant.vy, spin: plant.spin });
    });
    const visibleBodies = placements.filter(body => body.x + body.radius >= 0 && body.x - body.radius <= innerWidth
      && body.y + body.radius >= 0 && body.y - body.radius <= innerHeight);
    resolvePlantCollisions(visibleBodies, porch.constrain);
    placements.forEach(body => {
      const { plant, i, size, angle, flowerOnly, sprite, life, water, x, y } = body;
      // Contact changes the resting position, rather than winding up a restoring spring.
      plant.restX += x - body.startX; plant.restY += y - body.startY;
      plant.vx = body.vx; plant.vy = body.vy; plant.spin = body.spin;
      if (plant.renderX === null || plant.renderY === null || motion.matches) {
        plant.renderX = x; plant.renderY = y; plant.renderVX = 0; plant.renderVY = 0;
      } else {
        const smoothX = dampedMotion(plant.renderX, plant.renderVX, x, delta);
        const smoothY = dampedMotion(plant.renderY, plant.renderVY, y, delta);
        plant.renderX = smoothX.position; plant.renderVX = smoothX.velocity;
        plant.renderY = smoothY.position; plant.renderVY = smoothY.velocity;
      }
      const renderX = plant.renderX, renderY = plant.renderY;
      const speed = Math.hypot(plant.vx, plant.vy);
      waterBodies.set([renderX / innerWidth, renderY / innerHeight, size * .45 / Math.min(innerWidth, innerHeight), Math.min(1, speed / 60)], i * 4);
      drawPlantWake(context, renderX, renderY, size, speed, i, time, motion.matches);
      const drawing = pixelMode ? pixelRenderer.begin(i, size * Math.max(1, sprite.height / sprite.width) * 1.7 + 20) : spritesContext!;
      drawing.save();
      if (!pixelMode) drawing.translate(renderX, renderY);
      drawing.rotate(pixelMode ? plant.angle : angle);
      drawing.shadowColor = 'rgba(12, 46, 63, .38)';
      drawing.shadowBlur = pixelMode ? 0 : 14;
      drawing.shadowOffsetY = 7;
      const ratio = sprite.height / sprite.width;
      if (!flowerOnly) {
        const surface = padWater.get(i);
        const localX = water.x * Math.cos(angle) + water.y * Math.sin(angle);
        const localY = -water.x * Math.sin(angle) + water.y * Math.cos(angle);
        const tilt = { x: Math.max(-1, Math.min(1, localX / 300 + plant.vx / 80)),
          y: Math.max(-1, Math.min(1, localY / 300 + plant.vy / 80)) };
        const wetLeaf = surface?.update(delta, time, tilt, Math.min(1, Math.hypot(water.x, water.y) / 200), motion.matches) ?? sprite;
        drawing.drawImage(wetLeaf, -size / 2, -size * ratio / 2, size, size * ratio);
        drawing.shadowBlur = 0; drawing.shadowOffsetY = 0;
        if (surface && !motion.matches) for (const ring of surface.runoff) {
          drawing.strokeStyle = `rgba(221,246,244, ${Math.max(0, 1 - ring.age / 1.5) * .22})`;
          drawing.lineWidth = .75;
          drawing.beginPath();
          drawing.arc((ring.x - .5) * size, (ring.y - .5) * size * ratio, 3 + ring.age * 12, 0, Math.PI * 2);
          drawing.stroke();
        }
      }
      if (life && stages.length) {
        drawFlower(drawing, stages[i % 3], life, size * (flowerOnly ? 1 : .62));
      }
      drawing.restore();
      if (pixelMode) pixelRenderer.draw(spritesContext!, i, renderX, renderY);
    });
    // Golden glimmers are individual animated marks, never baked into the water.
    for (let i = 0; i < 28; i++) {
      const u = ((i * 73 + 31) % 101) / 101;
      const v = ((i * 47 + 17) % 97) / 97;
      if (u > .12 && u < .58 && v > .30 && v < .67) continue;
      const x = left + u * width + Math.sin(time * .24 + i) * 9;
      const y = top + v * height + Math.cos(time * .31 + i) * 7;
      const opacity = motion.matches ? .35 : Math.max(0, Math.sin(time * .9 + i * 2.4)) ** 3 * .85;
      context.save();
      context.translate(x, y);
      context.fillStyle = `rgba(255, 227, 156, ${opacity})`;
      context.shadowColor = '#ffe4a0';
      context.shadowBlur = pixelMode ? 0 : 9;
      const size = i % 4 === 0 ? 4 : 1.4;
      context.beginPath();
      if (i % 4 === 0) {
        context.moveTo(0, -size); context.quadraticCurveTo(.5, -.5, size, 0);
        context.quadraticCurveTo(.5, .5, 0, size); context.quadraticCurveTo(-.5, .5, -size, 0);
        context.quadraticCurveTo(-.5, -.5, 0, -size);
      } else context.arc(0, 0, size, 0, Math.PI * 2);
      context.fill(); context.restore();
    }
    if (!motion.matches) frame = requestAnimationFrame(draw);
  }
  function restart(): void {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (motion.matches) { waves.length = 0; wakes.length = 0; }
    if (!document.hidden && sprites.length) frame = requestAnimationFrame(draw);
  }
  function move(event: PointerEvent): void {
    const now = performance.now();
    if (motion.matches || now - lastMove < 35) return;
    wakes.unshift({ x: event.clientX / innerWidth, y: event.clientY / innerHeight, born: now });
    wakes.length = Math.min(wakes.length, 24);
    lastMove = now;
  }
  function click(event: MouseEvent): void {
    if (motion.matches) return;
    const now = performance.now();
    for (let i = 0; i < 3; i++) waves.unshift({ x: event.clientX / innerWidth, y: event.clientY / innerHeight, born: now + i * 280 });
    waves.length = Math.min(waves.length, 8);
  }
  function onResize(): void { resize(); restart(); }
  function loadPads(): void {
    if (disposed || sprites.length || !image.naturalWidth || !originalImage.naturalWidth) return;
    sprites.push(...splitPlantSprites(image, 3, 2).map(sprite => pixelMode ? pixelArtwork(sprite, 80, 'plant') : sprite));
    const original = splitPlantSprites(originalImage, 3, 2)[0];
    sprites.push(pixelMode ? pixelArtwork(original, 80, 'plant') : original);
    plants.forEach((_, i) => padWater.set(i, createPadWater(sprites[leafVariants[i]], i)));
    restart();
  }
  image.onload = loadPads;
  originalImage.onload = loadPads;
  flowerImage.onload = () => {
    if (disposed) return;
    const flowers = extractFlowerSprites(flowerImage, 3, 4).map(sprite => pixelMode ? pixelArtwork(sprite, 80, 'plant') : sprite);
    for (let column = 0; column < 3; column++) stages.push([flowers[column], flowers[column + 3], flowers[column + 6], flowers[column + 9]]);
    restart();
  };
  flowerImage.src = flowerUrl;
  image.src = spriteUrl;
  originalImage.src = originalSpriteUrl;
  resize();
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('click', click);
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', restart);
  motion.addEventListener('change', restart);
  return { canvas, spritesCanvas, waterBodies, destroy() {
    disposed = true; cancelAnimationFrame(frame); image.onload = null; originalImage.onload = null; flowerImage.onload = null;
    window.removeEventListener('pointermove', move); window.removeEventListener('click', click);
    window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', restart);
    motion.removeEventListener('change', restart); canvas.remove(); spritesCanvas.remove();
  } };
}
