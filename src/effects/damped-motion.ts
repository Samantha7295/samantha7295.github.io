/** Analytic critically damped motion: continuous velocity, with no overshoot or frame-size instability. */
export function dampedMotion(position: number, velocity: number, target: number, delta: number, settleTime = .26) {
  const omega = 2 / settleTime;
  const difference = position - target;
  const step = (velocity + omega * difference) * delta;
  const decay = Math.exp(-omega * delta);
  return {
    position: target + (difference + step) * decay,
    velocity: (velocity - omega * step) * decay,
  };
}
