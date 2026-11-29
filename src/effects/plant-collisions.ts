export type PlantBody = {
  x: number; y: number; vx: number; vy: number;
  radius: number; mass: number; spin: number;
  boundaryRadius?: number;
};
type Constrain = (x: number, y: number, radius: number) => { x: number; y: number };

/** Soft, low-bounce contacts: large pads resist more and smaller ones drift aside. */
export function resolvePlantCollisions(bodies: PlantBody[], constrain: Constrain): void {
  for (let pass = 0; pass < 10; pass++) {
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i], b = bodies[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const distance = Math.hypot(dx, dy);
      const contact = a.radius + b.radius + 3;
      if (distance >= contact) continue;
      // Deterministic normal also separates objects starting at exactly the same point.
      const nx = distance > .001 ? dx / distance : 1;
      const ny = distance > .001 ? dy / distance : 0;
      const invA = 1 / a.mass, invB = 1 / b.mass, total = invA + invB;
      const correction = (contact - distance) / total;
      a.x -= nx * correction * invA; a.y -= ny * correction * invA;
      b.x += nx * correction * invB; b.y += ny * correction * invB;
      const relativeX = b.vx - a.vx, relativeY = b.vy - a.vy;
      const incoming = relativeX * nx + relativeY * ny;
      if (incoming >= 0) continue;
      const impulse = -1.06 * incoming / total;
      a.vx -= impulse * nx * invA; a.vy -= impulse * ny * invA;
      b.vx += impulse * nx * invB; b.vy += impulse * ny * invB;
      // A small tangential drag and turn lets leaves brush past one another.
      const slip = (relativeX * -ny + relativeY * nx) * .08 / total;
      a.vx += -ny * slip * invA; a.vy += nx * slip * invA;
      b.vx -= -ny * slip * invB; b.vy -= nx * slip * invB;
      a.spin = Math.max(-.2, Math.min(.2, a.spin + slip * invA / a.radius * .15));
      b.spin = Math.max(-.2, Math.min(.2, b.spin - slip * invB / b.radius * .15));
    }
    // Recheck the porch after every contact so a neighbour cannot push a pad under it.
    for (const body of bodies) {
      const safe = constrain(body.x, body.y, body.boundaryRadius ?? body.radius + 10);
      if (safe.x !== body.x) body.vx = Math.min(0, body.vx);
      if (safe.y !== body.y) body.vy = Math.max(0, body.vy);
      body.x = safe.x; body.y = safe.y;
    }
  }
}
