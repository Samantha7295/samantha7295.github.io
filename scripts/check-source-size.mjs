import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const extensions = new Set(['.ts', '.js', '.mjs', '.css', '.json', '.yml', '.yaml', '.html']);
const files = ['index.html', 'package.json', 'tsconfig.json', 'vite.config.ts'];

async function collect(directory) {
  for (const entry of await readdir(join(root, directory), { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.isFile() && extensions.has(extname(path))) files.push(path);
  }
}
for (const directory of ['src', 'build', 'scripts', 'tests', '.github']) await collect(directory);
let largest = { lines: 0, path: '' };
const violations = [];
for (const path of files) {
  const source = await readFile(join(root, path), 'utf8');
  const lines = source ? source.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').length : 0;
  if (lines > largest.lines) largest = { lines, path };
  if (lines > 500) violations.push(`${path}: ${lines} lines (maximum 500)`);
}
if (violations.length) {
  console.error(violations.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`${files.length} authored code/config files meet the 500-line limit. Largest: ${largest.path} (${largest.lines} lines).`);
}
