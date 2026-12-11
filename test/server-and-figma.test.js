import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handle } from '../server/server.js';
import { generate, rows } from '../src/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));

function get(server, p) {
  return new Promise((resolve, reject) => {
    http.get({ port: server.address().port, path: p }, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, type: res.headers['content-type'], cors: res.headers['access-control-allow-origin'], body }));
    }).on('error', reject);
  });
}

test('API: JSON, rows, CSV, errors, CORS', async () => {
  const server = http.createServer(handle).listen(0);
  await new Promise((r) => server.once('listening', r));
  try {
    const meta = await get(server, '/api/v1/meta');
    assert.equal(meta.status, 200);
    assert.equal(meta.cors, '*');

    const menu = await get(server, '/api/v1/menu?locale=ja-JP&seed=demo&cuisine=japanese');
    const m = JSON.parse(menu.body);
    assert.equal(m.items[0].currency, 'JPY');
    // API output equals library output for the same seed
    assert.deepEqual(m, JSON.parse(JSON.stringify(generate('menu', { locale: 'ja-JP', seed: 'demo', cuisine: 'japanese' }))));

    const lab = JSON.parse((await get(server, '/api/v1/labs?panels=cbc,lipid&seed=1&format=rows')).body);
    assert.ok(lab.rows.some((r) => r.panel.startsWith('Lipid')));

    const csv = await get(server, '/api/v1/people?count=3&seed=x&format=csv');
    assert.match(csv.type, /text\/csv/);
    assert.equal(csv.body.trim().split('\n').length, 4);

    assert.equal((await get(server, '/api/v1/cars')).status, 404);
    assert.equal((await get(server, '/api/v1/people?locale=xx')).status, 400);
  } finally {
    server.close();
  }
});

// Minimal fake of the Figma plugin API — enough to run code.js for real.
function fakeFigma(selection) {
  const loaded = [];
  let handler, notified = '';
  const figma = {
    mixed: Symbol('mixed'),
    currentPage: { selection },
    showUI() {}, on() {},
    ui: { postMessage() {}, resize() {}, set onmessage(fn) { handler = fn; }, get onmessage() { return handler; } },
    loadFontAsync: async (f) => { loaded.push(f.family); },
    notify: (m) => { notified = m; }
  };
  return { figma, loaded, send: (m) => handler(m), notified: () => notified };
}
const text = (name, x = 0, y = 0) => ({ type: 'TEXT', name, x, y, characters: 'Lorem ipsum', fontName: { family: 'Inter', style: 'Regular' }, getRangeAllFontNames() { return [this.fontName]; } });
const card = (y, kids) => ({ type: 'FRAME', name: 'Card', x: 0, y, children: kids, findAll(fn) { return kids.filter(fn); } });

function runPlugin(selection) {
  const f = fakeFigma(selection);
  vm.runInNewContext(fs.readFileSync(path.join(here, '../figma-plugin/code.js'), 'utf8'), { figma: f.figma, __html__: '', console });
  return f;
}

test('Figma plugin fills #field layers card-by-card, top to bottom', async () => {
  const cards = [card(200, [text('#fullName'), text('#email'), text('Static label')]), card(0, [text('#fullName'), text('#email')])];
  const f = runPlugin(cards);
  const data = rows(generate('people', { locale: 'ko-KR', count: 2, seed: 'fig' }));
  await f.send({ type: 'fill', rows: data });
  // card at y=0 gets row 0
  assert.equal(cards[1].children[0].characters, data[0].fullName);
  assert.equal(cards[0].children[1].characters, data[1].email);
  assert.equal(cards[0].children[2].characters, 'Lorem ipsum', 'untagged layers are left alone');
  assert.ok(f.loaded.includes('Inter'), 'fonts are loaded before editing');
  assert.match(f.notified(), /Filled 4 layers in 2 cards/);
});

test('Figma plugin fills a selected list frame and plain text layers', async () => {
  const items = [card(0, [text('#name'), text('#price')]), card(60, [text('#name'), text('#price')]), card(120, [text('#name'), text('#price')])];
  const list = { type: 'FRAME', name: 'Menu list', children: items, findAll() { return []; } };
  const f = runPlugin([list]);
  const data = rows(generate('menu', { locale: 'fr-FR', cuisine: 'french', seed: 'fig' }));
  await f.send({ type: 'fill', rows: data });
  assert.equal(items[2].children[1].characters, data[2].price);

  const plain = [text('Title', 0, 30), text('Title', 0, 0)];
  const g = runPlugin(plain);
  await g.send({ type: 'fill', rows: data, field: 'name' });
  assert.equal(plain[1].characters, data[0].name);
  assert.equal(plain[0].characters, data[1].name);
});
