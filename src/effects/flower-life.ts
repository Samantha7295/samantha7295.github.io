export type FlowerLife = {
  from: number; to: number; blend: number; growth: number; opacity: number;
  arrival: number; departure: number; visible: boolean;
};
const smooth = (x: number) => { const t = Math.max(0, Math.min(x, 1)); return t * t * (3 - 2 * t); };

/** A long bloom, a slow offscreen departure, then a quiet interval before arrival. */
export function flowerLife(seconds: number, index: number, reducedMotion = false): FlowerLife {
  const age = reducedMotion ? 50 : ((seconds + index * 13) % 180 + 180) % 180;
  const common = {
    opacity: 1, arrival: 1 - smooth(age / 18),
    departure: smooth((age - 102) / 30), visible: age < 132,
  };
  if (age < 7) return { ...common, from: 0, to: 0, blend: 0, growth: .3 + smooth(age / 7) * .28 };
  if (age < 15) return { ...common, from: 0, to: 1, blend: smooth((age - 7) / 8), growth: .58 + smooth((age - 7) / 8) * .22 };
  if (age < 24) return { ...common, from: 1, to: 2, blend: smooth((age - 15) / 9), growth: .8 + smooth((age - 15) / 9) * .2 };
  if (age < 90) return { ...common, from: 2, to: 2, blend: 0, growth: 1 };
  if (age < 102) return { ...common, from: 2, to: 3, blend: smooth((age - 90) / 12), growth: 1 };
  return { ...common, from: 3, to: 3, blend: 0, growth: 1 };
}

export function drawFlower(ctx: CanvasRenderingContext2D, stages: HTMLCanvasElement[], life: FlowerLife, size: number): void {
  const render = (stage: number, alpha: number) => {
    const sprite = stages[stage];
    if (!sprite || alpha <= 0) return;
    ctx.globalAlpha = life.opacity * alpha;
    const width = size * life.growth;
    const height = width * sprite.height / sprite.width;
    ctx.drawImage(sprite, -width / 2, -height / 2, width, height);
  };
  ctx.save();
  render(life.from, life.from === life.to ? 1 : 1 - life.blend);
  if (life.from !== life.to) render(life.to, life.blend);
  ctx.restore();
}
