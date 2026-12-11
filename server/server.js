// Unipsum API — zero dependencies, just Node's http module.
//
//   GET /api/v1/meta
//   GET /api/v1/:domain?locale=ja-JP&count=5&seed=demo[&format=csv|rows]
//        domain = people | menu | flights | labs
//        extra params: cuisine, itemsPerSection, from, to, date, cabin,
//                      panels=cbc,bmp  profile=prediabetes  units=si|conventional
//   GET /            → web playground
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate, rows, toCSV, meta, DOMAINS } from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8787;
const PLAYGROUND = path.join(__dirname, '../docs/index.html');

// Tiny fixed-window rate limit so a public deploy can't be hammered.
const hits = new Map();
function limited(ip) {
  const now = Date.now(), w = 60_000, max = 120;
  const h = hits.get(ip) || { t: now, n: 0 };
  if (now - h.t > w) { h.t = now; h.n = 0; }
  h.n++;
  hits.set(ip, h);
  return h.n > max;
}

function send(res, status, body, type = 'application/json; charset=utf-8', extra = {}) {
  res.writeHead(status, {
    'Content-Type': type,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Cache-Control': 'no-store',
    'X-Data-Notice': 'synthetic; all records are randomly generated and fictional',
    ...extra
  });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body, null, 2));
}

export function handle(req, res) {
  if (req.method === 'OPTIONS') return send(res, 204, '');
  if (req.method !== 'GET') return send(res, 405, { error: 'Only GET is supported' });
  if (limited(req.socket.remoteAddress)) return send(res, 429, { error: 'Too many requests — slow down a little.' });

  const url = new URL(req.url, 'http://localhost');
  const parts = url.pathname.replace(/\/+$/, '').split('/').filter(Boolean);

  if (parts.length === 0) {
    if (fs.existsSync(PLAYGROUND)) return send(res, 200, fs.readFileSync(PLAYGROUND), 'text/html; charset=utf-8');
    return send(res, 200, { name: 'unipsum', docs: '/api/v1/meta', hint: 'run `npm run build` to generate the playground' });
  }
  if (parts[0] !== 'api' || parts[1] !== 'v1') return send(res, 404, { error: 'Not found' });
  if (parts[2] === 'meta') return send(res, 200, meta());

  const domain = parts[2];
  if (!DOMAINS[domain]) return send(res, 404, { error: `Unknown domain "${domain}"`, domains: Object.keys(DOMAINS) });

  const q = Object.fromEntries(url.searchParams);
  const opts = { ...q };
  if (q.count) opts.count = Number(q.count);
  if (q.itemsPerSection) opts.itemsPerSection = Number(q.itemsPerSection);
  if (q.age) opts.age = Number(q.age);
  if (q.panels) opts.panels = q.panels.split(',').map((s) => s.trim()).filter(Boolean);
  if (q.safeEmails) opts.safeEmails = q.safeEmails !== 'false';
  delete opts.format;

  try {
    const result = generate(domain, opts);
    const format = q.format || 'json';
    if (format === 'csv') {
      return send(res, 200, toCSV(rows(result)), 'text/csv; charset=utf-8', { 'Content-Disposition': `inline; filename="SAMPLE-${domain}-${result.locale}-${result.seed}.csv"` });
    }
    if (format === 'rows') return send(res, 200, { ...result, items: undefined, rows: rows(result) });
    return send(res, 200, result);
  } catch (e) {
    return send(res, 400, { error: e.message });
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  http.createServer(handle).listen(PORT, () => {
    console.log(`Unipsum API on http://localhost:${PORT}`);
    console.log(`  try  http://localhost:${PORT}/api/v1/menu?locale=ja-JP&seed=demo`);
  });
}
