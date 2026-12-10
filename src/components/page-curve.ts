export type PageSegment = { x: number; z: number; angle: number; length: number; depth: number };

/** Arc-length coordinates for a sheet curling back over itself and around the spine. */
export function pageCurve(progress: number, width: number, count: number, bindingWidth = 28): PageSegment[] {
  const p = Math.max(0, Math.min(1, progress));
  const crease = width * (1 - p);
  const radius = 3 + width * .075 * Math.sin(Math.PI * p);
  const firstArc = Math.PI * radius;
  const hingeRadius = Math.min(radius, 8);
  const quarterArc = Math.PI * hingeRadius / 2;
  const spineDrop = 4 * radius - 2 * hingeRadius;

  function point(distance: number): { x: number; z: number } {
    if (distance <= crease) return { x: distance, z: 0 };
    let remaining = distance - crease;
    if (remaining <= firstArc) {
      const theta = remaining / radius;
      return { x: crease + radius * Math.sin(theta), z: radius * (1 - Math.cos(theta)) };
    }
    remaining -= firstArc;
    // Carry the paper across the entire cloth spine before bending down behind it.
    // Turning at x=0 would intersect the binding, which extends left of the paper.
    if (remaining <= crease + bindingWidth) return { x: crease - remaining, z: 2 * radius };
    remaining -= crease + bindingWidth;
    if (remaining <= quarterArc) {
      const theta = Math.PI + remaining / hingeRadius;
      return { x: -bindingWidth + hingeRadius * Math.sin(theta), z: 2 * radius - hingeRadius * (1 + Math.cos(theta)) };
    }
    remaining -= quarterArc;
    if (remaining <= spineDrop) return { x: -bindingWidth - hingeRadius, z: 2 * radius - hingeRadius - remaining };
    remaining -= spineDrop;
    if (remaining <= quarterArc) {
      const theta = Math.PI * 1.5 + remaining / hingeRadius;
      return { x: -bindingWidth + hingeRadius * Math.sin(theta), z: -2 * radius + hingeRadius * (1 - Math.cos(theta)) };
    }
    return { x: -bindingWidth + remaining - quarterArc, z: -2 * radius };
  }

  const step = width / count;
  return Array.from({ length: count }, (_, index) => {
    const a = point(index * step);
    const b = point((index + 1) * step);
    return {
      x: a.x, z: a.z,
      angle: Math.atan2(b.z - a.z, b.x - a.x),
      length: Math.hypot(b.x - a.x, b.z - a.z),
      depth: (a.z + b.z) / 2,
    };
  });
}
