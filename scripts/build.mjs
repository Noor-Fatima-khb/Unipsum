// Builds:
//   dist/unipsum.js            – browser global (window.Unipsum)
//   dist/unipsum.mjs           – ES module
//   docs/index.html            – the playground as ONE self-contained HTML file (GitHub Pages ready)
//   figma-plugin/ui.html       – plugin UI with the generator inlined (no network access needed)
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = (...x) => path.join(root, ...x);
fs.mkdirSync(p('dist'), { recursive: true });
fs.mkdirSync(p('docs'), { recursive: true });

await build({ entryPoints: [p('src/index.js')], bundle: true, format: 'iife', globalName: 'Unipsum', outfile: p('dist/unipsum.js'), target: 'es2019', minify: true, legalComments: 'none' });
await build({ entryPoints: [p('src/index.js')], bundle: true, format: 'esm', outfile: p('dist/unipsum.mjs'), target: 'es2020' });

// Playground: inline the bundle so the page is a single file.
const lib = fs.readFileSync(p('dist/unipsum.js'), 'utf8');
const tpl = fs.readFileSync(p('web/playground.html'), 'utf8');
const html = tpl.replace('<!-- @UNIPSUM -->', () => `<script>${lib.replace(/<\/script/gi, '<\\/script')}</script>`);
fs.writeFileSync(p('docs/index.html'), html);

// Figma plugin: generation runs in the plugin's UI iframe (a real browser with
// full Intl support for currencies & time zones); the sandboxed main thread
// (code.js) only writes values into layers. So the bundle is inlined into ui.html.
const ui = fs.readFileSync(p('figma-plugin/src/ui.html'), 'utf8');
fs.writeFileSync(p('figma-plugin/ui.html'), ui.replace('<!-- @UNIPSUM -->', () => `<script>${lib.replace(/<\/script/gi, '<\\/script')}</script>`));

const kb = (f) => (fs.statSync(p(f)).size / 1024).toFixed(0) + ' KB';
console.log('built dist/unipsum.js', kb('dist/unipsum.js'), '· docs/index.html', kb('docs/index.html'), '· figma-plugin/ui.html', kb('figma-plugin/ui.html'));
