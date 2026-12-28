// Keep the inlined logo symbol in step with public/logo.svg.
//
// The mark is used by reference (<use href="#bb-logo">) so one definition per page is enough, and
// the gradient stops read CSS variables so the mark can follow the theme. That means the symbol has
// to be inlined in every page, which is exactly the sort of copy that drifts. This script is the
// single source: it reads public/logo.svg and rewrites the <svg class="bb-sprite"> block in each
// page. It runs before vite build.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const logo = readFileSync(resolve(root, 'public/logo.svg'), 'utf8');

// the drawing itself: everything between the closing </defs> and </svg>
const body = logo.split('</defs>')[1].replace(/<\/svg>\s*$/, '').trim();

// the drawings and the paint come straight from logo.svg, with the gradient stops swapped for
// themeable variables (the light values stay as fallbacks)
const map = {
  bbMark: ['--mark-1', '--mark-2', '--mark-3'],
  bbFold: ['--fold-1', '--fold-2', '--fold-3'],
};
const defsBlock = logo
  .match(/<defs>[\s\S]*?<\/defs>/)[0]
  .replace(/<linearGradient id="(bb\w+)"[\s\S]*?<\/linearGradient>/g, (grad, id) => {
    let i = 0;
    const names = map[id] || [];
    return grad.replace(/stop-color="(#[0-9a-f]{3,8})"/gi, (whole, hex) =>
      names[i] ? `stop-color="var(${names[i++]}, ${hex})"` : whole);
  });

const sprite = `<svg class="bb-sprite" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
${defsBlock.replace(/^<defs>/, '  <defs>').split('\n').map((l) => '  ' + l.trim()).join('\n')}
  <symbol id="bb-logo" viewBox="0 0 290 312">
${body.split('\n').map((l) => '    ' + l.trim()).join('\n')}
  </symbol>
</svg>`;

const pages = ['index.html', 'app.html', 'public/privacy.html', 'public/pay.html'];
let changed = 0;

for (const page of pages) {
  const path = resolve(root, page);
  if (!existsSync(path)) { console.warn(`skip (missing): ${page}`); continue; }
  const html = readFileSync(path, 'utf8');
  const next = html.replace(/<svg class="bb-sprite"[\s\S]*?<\/svg>/, () => sprite);
  if (!/<svg class="bb-sprite"/.test(html)) { console.warn(`no sprite block: ${page}`); continue; }
  if (next === html) { console.log(`already in sync: ${page}`); continue; }
  changed += 1;
  writeFileSync(path, next);
}

console.log(`brand: symbol synced into ${changed} page(s)`);
