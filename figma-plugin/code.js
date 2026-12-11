// Unipsum for Figma — main thread.
//
// How filling works:
//  1. Name text layers with a field, prefixed by #:  #fullName  #price  #departTime
//  2. Select either
//       • several cards (frames / instances / groups) → one record per card, or
//       • ONE list frame whose children are cards     → one record per child, or
//       • plain text layers                           → one record per layer, using the
//                                                       field picked in the plugin UI.
//  3. Pick a domain + locale and press Fill. Same seed → same data.
// Layers named #avatarColor (any shape) get that colour as their fill.

figma.showUI(__html__, { width: 380, height: 620, themeColors: true });

const CONTAINER = { FRAME: 1, INSTANCE: 1, COMPONENT: 1, GROUP: 1, SECTION: 1 };

function textLayersIn(node) {
  if (node.type === 'TEXT') return [node];
  if (!('findAll' in node)) return [];
  return node.findAll((n) => n.type === 'TEXT');
}

function taggedIn(node) {
  const all = node.type === 'TEXT' || !('findAll' in node) ? [node] : [node].concat(node.findAll((n) => n.name.charAt(0) === '#'));
  return all.filter((n) => n.name.charAt(0) === '#');
}

/** Turn the selection into a list of record slots. */
function planSlots(selection) {
  if (!selection.length) return { kind: 'empty', slots: [] };
  const allText = selection.every((n) => n.type === 'TEXT');
  if (allText && !selection.some((n) => n.name.charAt(0) === '#')) {
    return { kind: 'text', slots: selection.slice().sort(byPosition).map((n) => ({ node: n, tagged: [] })) };
  }
  // One list container with repeated children → each child is a card
  if (selection.length === 1 && CONTAINER[selection[0].type] && 'children' in selection[0]) {
    const kids = selection[0].children.filter((c) => CONTAINER[c.type]);
    const tagged = kids.filter((k) => taggedIn(k).length);
    if (tagged.length >= 2) return { kind: 'cards', slots: tagged.slice().sort(byPosition).map((k) => ({ node: k, tagged: taggedIn(k) })) };
  }
  return { kind: 'cards', slots: selection.slice().sort(byPosition).map((n) => ({ node: n, tagged: taggedIn(n) })) };
}

function byPosition(a, b) {
  const ay = a.absoluteTransform ? a.absoluteTransform[1][2] : a.y;
  const by = b.absoluteTransform ? b.absoluteTransform[1][2] : b.y;
  const ax = a.absoluteTransform ? a.absoluteTransform[0][2] : a.x;
  const bx = b.absoluteTransform ? b.absoluteTransform[0][2] : b.x;
  return Math.abs(ay - by) > 4 ? ay - by : ax - bx;
}

function fieldFor(name, row) {
  const key = name.slice(1).trim().split(/[\s/]/)[0];
  if (key in row) return key;
  const lower = key.toLowerCase();
  return Object.keys(row).find((k) => k.toLowerCase() === lower) || null;
}

async function setText(node, value) {
  const len = node.characters.length;
  const fonts = len ? node.getRangeAllFontNames(0, len) : [node.fontName];
  for (const f of fonts) if (f && f !== figma.mixed) await figma.loadFontAsync(f);
  node.characters = String(value);
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

function describe() {
  const plan = planSlots(figma.currentPage.selection);
  const fields = {};
  plan.slots.forEach((s) => s.tagged.forEach((t) => { fields[t.name.slice(1).split(/[\s/]/)[0]] = 1; }));
  figma.ui.postMessage({ type: 'selection', kind: plan.kind, count: plan.slots.length, fields: Object.keys(fields) });
}

figma.on('selectionchange', describe);
describe();

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'resize') return figma.ui.resize(380, msg.height);
  if (msg.type !== 'fill') return;
  const plan = planSlots(figma.currentPage.selection);
  if (!plan.slots.length) return figma.notify('Select some layers first — cards with #field text layers, or plain text layers.');
  const rows = msg.rows || [];
  if (!rows.length) return figma.notify('No data generated.');

  let filled = 0, missing = {};
  for (let i = 0; i < plan.slots.length; i++) {
    const row = rows[i % rows.length];
    const slot = plan.slots[i];
    if (plan.kind === 'text') {
      const f = msg.field && row[msg.field] !== undefined ? msg.field : Object.keys(row)[0];
      await setText(slot.node, row[f]);
      filled++;
      continue;
    }
    for (const layer of slot.tagged) {
      const f = fieldFor(layer.name, row);
      if (!f) { missing[layer.name] = 1; continue; }
      if (layer.type === 'TEXT') { await setText(layer, row[f]); filled++; }
      else if ('fills' in layer && /^#?[0-9a-f]{6}$/i.test(String(row[f]))) {
        layer.fills = [{ type: 'SOLID', color: hexToRgb(String(row[f])) }];
        filled++;
      }
    }
  }
  const miss = Object.keys(missing);
  figma.notify(`Filled ${filled} layer${filled === 1 ? '' : 's'} in ${plan.slots.length} ${plan.kind === 'text' ? 'text layers' : 'cards'}` + (miss.length ? ` · no data for ${miss.slice(0, 3).join(', ')}` : ''));
  figma.ui.postMessage({ type: 'done', filled, missing: miss });
};
