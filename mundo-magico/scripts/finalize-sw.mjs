// Writes dist/sw.js with a content-hashed cache name and the exact list of built files.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const files = walk(dist).filter((f) => !f.endsWith('sw.js') && !f.endsWith('_headers') && !f.endsWith('.map')).sort();
for (const f of files) if (statSync(f).size === 0) throw new Error(`Empty build output: ${f}`);

const hash = createHash('sha256');
for (const f of files) hash.update(relative(dist, f)).update(readFileSync(f));
const urls = files.map((f) => '/' + relative(dist, f).split('\\').join('/')).map((u) => (u === '/index.html' ? '/' : u));
const template = readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8');
writeFileSync(join(dist, 'sw.js'), template.replace('__VERSION__', hash.digest('hex').slice(0, 10)).replace('__FILES__', JSON.stringify(urls)));
console.log(`sw.js: ${urls.length} files precached`);
