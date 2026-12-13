import assert from 'node:assert/strict';
import test from 'node:test';
import { createDustGesture } from '../src/effects/dust-gesture.ts';

function circles(detector, turns, start = 0, direction = 1, radius = 60) {
  let hits = 0;
  for (let i = 0; i <= turns * 80; i++) {
    const angle = i / 80 * 2 * Math.PI * direction;
    if (detector.move(300 + Math.cos(angle) * radius, 300 + Math.sin(angle) * radius, start + i * 20)) hits++;
  }
  return hits;
}

test('requires two deliberate circles in either direction', () => {
  for (const direction of [-1, 1]) {
    assert.equal(circles(createDustGesture(), 1, 0, direction), 0);
    assert.equal(circles(createDustGesture(), 2, 0, direction), 1);
  }
});
test('fast repeated shakes trigger, but a straight sweep and tiny jitter do not', () => {
  const detector = createDustGesture();
  let hits = 0;
  for (let i = 0; i < 8; i++) hits += Number(detector.move(i % 2 ? 500 : 300, 300, i * 65));
  assert.equal(hits, 1);
  const straight = createDustGesture();
  for (let i = 0; i < 100; i++) assert.equal(straight.move(i * 15, 200, i * 10), false);
  assert.equal(circles(createDustGesture(), 3, 0, 1, 8), 0);
});
test('continued circles keep the gesture active and a fresh gesture works after a pause', () => {
  const detector = createDustGesture();
  assert.ok(circles(detector, 4) >= 4);
  assert.equal(circles(detector, 2, 11000), 1);
});
test('pauses and leaving the page reset partial circles', () => {
  const detector = createDustGesture();
  assert.equal(circles(detector, 1), 0);
  assert.equal(circles(detector, 1, 2500), 0);
  detector.reset();
  assert.equal(circles(detector, 1, 4500), 0);
});

test('sustained aggressive shaking keeps triggering without a long cooldown', () => {
  const detector = createDustGesture();
  let hits = 0;
  for (let i = 0; i < 60; i++) hits += Number(detector.move(i % 2 ? 500 : 300, 300, i * 65));
  assert.ok(hits >= 5);
});
