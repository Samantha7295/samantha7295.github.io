import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

test('production policy blocks injected scripts and unwanted resource types', () => {
  const meta = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/);
  assert.ok(meta, 'production HTML must include CSP');
  assert.ok(html.indexOf(meta[0]) < html.indexOf('<script'), 'policy must precede scripts');
  const policy = meta[1].replaceAll('&#39;', "'");
  const directives = new Map(policy.split(';').map(value => {
    const [name, ...sources] = value.trim().split(/\s+/);
    return [name, sources.join(' ')];
  }));
  for (const name of ['default-src', 'base-uri', 'form-action', 'object-src', 'frame-src']) {
    assert.equal(directives.get(name), "'none'", name);
  }
  for (const name of ['script-src', 'style-src', 'font-src', 'connect-src']) {
    assert.equal(directives.get(name), "'self'", name);
  }
  assert.equal(directives.get('img-src'), "'self' data:");
  assert.doesNotMatch(policy, /unsafe-inline|unsafe-eval|https?:|\*/);
});

test('production entry uses bundled local files and hides referrers', () => {
  assert.match(html, /<meta name="referrer" content="no-referrer"/);
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length > 0);
  for (const [, attributes, body] of scripts) {
    assert.match(attributes, /src="\.\/assets\/[^\"]+\.js"/);
    assert.equal(body.trim(), '', 'no inline script execution');
  }
  assert.doesNotMatch(html, /\/src\/main\.ts|\bon\w+=|<base\b/i);
});
