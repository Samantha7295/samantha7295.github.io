/** Delicate ambient bubbles above the painted water, below plants. */
export function drawWaterDetails(ctx: CanvasRenderingContext2D, now: number,
  width: number, height: number, reducedMotion: boolean): void {
  if (reducedMotion) return;
  const time = now / 1000;
  ctx.save();
  ctx.lineCap = 'round';
  // Sparse, rising bubbles: each cluster grows, releases, and leaves a ring.
  for (let i = 0; i < 14; i++) {
    const life = ((time * .16 + i * .618) % 1);
    const opacity = Math.sin(life * Math.PI) * .32;
    const x = ((i * 137 + 89) % 997) / 997 * width + Math.sin(time * .4 + i) * 7;
    const y = ((i * 83 + 31) % 541) / 541 * height - life * 18;
    const radius = 1.3 + life * 3.5;
    ctx.strokeStyle = `rgba(226, 249, 255, ${opacity})`;
    ctx.lineWidth = .8;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(246, 255, 255, ${opacity * .9})`;
    ctx.beginPath(); ctx.arc(x - radius * .3, y - radius * .3, .7, 0, Math.PI * 2); ctx.fill();
    if (life > .75) {
      ctx.strokeStyle = `rgba(225, 247, 255, ${(1 - life) * .4})`;
      ctx.beginPath(); ctx.ellipse(x, y, radius * 2.5, radius * 2.5, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawPlantWake(ctx: CanvasRenderingContext2D, x: number, y: number,
  size: number, speed: number, phase: number, time: number, reducedMotion: boolean): void {
  if (reducedMotion) return;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const age = ((time * .28 + phase * .17 + i / 3) % 1);
    const radius = size * (.43 + age * .22);
    ctx.strokeStyle = `rgba(218, 247, 249, ${(1 - age) * (.13 + Math.min(speed / 140, .25))})`;
    ctx.lineWidth = 1 + (1 - age) * .3;
    ctx.beginPath();
    ctx.arc(x, y, radius, phase + age * .8, phase + age * .8 + Math.PI * 1.5);
    ctx.stroke();
  }
  ctx.restore();
}
