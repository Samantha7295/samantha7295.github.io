type Point = { x: number; y: number; time: number };

/** Recognise deliberate loops or energetic shaking, ignoring normal cursor travel. */
export function createDustGesture(cooldown = 180) {
  let points: Point[] = [];
  let lastTrigger = -Infinity;
  let continuingUntil = -Infinity;
  function reset(): void { points = []; continuingUntil = -Infinity; }

  function move(x: number, y: number, time: number): boolean {
    const previous = points.at(-1);
    if (previous && (time - previous.time > 350 || time < previous.time)) reset();
    const last = points.at(-1);
    // Resampling by distance keeps tiny event noise from adding false revolutions.
    if (last && Math.hypot(x - last.x, y - last.y) < 7) return false;
    points.push({ x, y, time });
    points = points.filter(point => time - point.time <= 4800).slice(-400);
    if (time - lastTrigger < cooldown || points.length < 6) return false;

    let turning = 0, absoluteTurning = 0, travel = 0;
    let fastTravel = 0, fastBends = 0;
    let minX = x, maxX = x, minY = y, maxY = y;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const dx = b.x - a.x, dy = b.y - a.y;
      const distance = Math.hypot(dx, dy);
      travel += distance;
      minX = Math.min(minX, b.x); maxX = Math.max(maxX, b.x);
      minY = Math.min(minY, b.y); maxY = Math.max(maxY, b.y);
      if (time - a.time <= 650) fastTravel += distance;
      if (i < 2) continue;
      const before = points[i - 2];
      const heading = Math.atan2(dy, dx) - Math.atan2(a.y - before.y, a.x - before.x);
      const turn = Math.atan2(Math.sin(heading), Math.cos(heading));
      turning += turn;
      absoluteTurning += Math.abs(turn);
      if (time - before.time <= 650 && Math.abs(turn) > .8) fastBends++;
    }
    const twoCircles = Math.abs(turning) >= Math.PI * 4 - .2
      && Math.abs(turning) / Math.max(absoluteTurning, .001) > .8
      && travel >= 400 && maxX - minX >= 45 && maxY - minY >= 45;
    const energetic = fastTravel >= 700 && fastBends >= 3;
    // Once activated, continued curved strokes keep the magic alive. A pause
    // still requires a fresh deliberate gesture rather than replaying old loops.
    const continuing = time < continuingUntil && travel >= 65
      && Math.abs(turning) >= 1.1
      && Math.abs(turning) / Math.max(absoluteTurning, .001) > .8;
    if (!twoCircles && !energetic && !continuing) return false;
    lastTrigger = time;
    continuingUntil = time + 900;
    points = [];
    return true;
  }
  return { move, reset };
}
