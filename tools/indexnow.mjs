// Pings IndexNow (Bing, Yandex, etc.) with every URL in sitemap.xml.
// Non-fatal on purpose: always exits 0. Usage: node tools/indexnow.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'sharpmd.app';
const KEY = '54fbb72fb29122dc57e98b88685746d9';

try {
  const xml = readFileSync(join(root, 'sitemap.xml'), 'utf8');
  const urlList = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
  });
  console.log(`IndexNow: ${urlList.length} URLs, HTTP ${res.status}`);
} catch (e) {
  console.log('IndexNow ping failed (ignored):', e && e.message);
}
process.exit(0);
