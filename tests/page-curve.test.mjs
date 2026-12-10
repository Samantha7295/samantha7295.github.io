import assert from 'node:assert/strict';
import test from 'node:test';
import { pageCurve } from '../src/components/page-curve.ts';

test('paper starts flat with the complete page visible', () => {
  pageCurve(0, 784, 64).forEach(({ x, z, angle, length }, index) => {
    assert.equal(x, index * 784 / 64);
    assert.equal(z, 0);
    assert.equal(angle, 0);
    assert.equal(length, 784 / 64);
  });
});

test('the curl remains connected, attached to the spine and on the book', () => {
  const width = 784, count = 64, step = width / count;
  for (let frame = 0; frame <= 100; frame++) {
    const curve = pageCurve(frame / 100, width, count);
    assert.equal(curve[0].x, 0);
    assert.equal(curve[0].z, 0);
    curve.forEach(({ x, z, angle, length }, index) => {
      assert.ok(Number.isFinite(x + z + angle + length));
      assert.ok(x >= -36.001, 'wrap stays within the binding and its outer bend');
      assert.ok(length <= step + 1e-8, 'paper cannot stretch');
      const next = curve[index + 1];
      if (!next) return;
      assert.ok(Math.abs(x + Math.cos(angle) * length - next.x) < 1e-8);
      assert.ok(Math.abs(z + Math.sin(angle) * length - next.z) < 1e-8);
    });
  }
});

test('the completed page wraps behind the book rather than leaving an extra leaf', () => {
  const curve = pageCurve(1, 784, 64);
  assert.ok(curve.filter(segment => segment.depth < 0).length >= 58);
  assert.ok(curve.at(-1).z < 0);
  assert.ok(curve.at(-1).x > 650);
  assert.ok(pageCurve(.5, 784, 64).some(segment => segment.z > 20), 'fold visibly lifts above the paper');
});

test('paper crosses the front of the complete binding before passing behind it', () => {
  for (const bindingWidth of [18, 31, 40]) {
    let covered = false;
    for (let frame = 1; frame <= 100; frame++) {
      const curve = pageCurve(frame / 100, 784, 128, bindingWidth);
      for (let i = 0; i < curve.length - 1; i++) {
        const a = curve[i], b = curve[i + 1];
        if (a.x <= -bindingWidth && a.z > 0) covered = true;
        if (a.z >= 0 && b.z < 0) {
          const t = a.z / (a.z - b.z);
          const crossingX = a.x + (b.x - a.x) * t;
          assert.ok(crossingX < -bindingWidth, 'paper may descend only outside the cloth spine');
        }
      }
    }
    assert.ok(covered, 'the turning sheet must reach over the outer binding edge');
  }
});
