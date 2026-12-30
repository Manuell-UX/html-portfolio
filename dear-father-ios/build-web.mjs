// Copies the live app (../prayer-notebook) into www/ for the iPhone: node build-web.mjs
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const from = new URL('../prayer-notebook/', import.meta.url), to = new URL('www/', import.meta.url), lib = new URL('node_modules/', import.meta.url);
rmSync(to, { recursive: true, force: true });
mkdirSync(new URL('fonts/', to), { recursive: true });
let html = readFileSync(new URL('index.html', from), 'utf8');
const swap = (from, to) => { const h = html.replace(from, () => to); if (h === html) throw new Error('not found in index.html: ' + from); html = h; };
// The letters come with the app, so the first opening works without internet and nothing is asked of Google.
swap(/(<link rel="preconnect"[^>]*>\s*)+<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/inter.css">');
swap('<script>', '<script src="capacitor.js"></script>\n<script src="phone.js"></script>\n<script>');
writeFileSync(new URL('index.html', to), html);
const RANGE = { latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD', 'latin-ext': 'U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF' };
let css = '';
for (const set of Object.keys(RANGE)) for (const w of [400, 600]) {
  const f = `inter-${set}-${w}-normal.woff2`;
  cpSync(new URL('@fontsource/inter/files/' + f, lib), new URL('fonts/' + f, to));
  css += `@font-face{font-family:Inter;font-style:normal;font-weight:${w};font-display:block;src:url(${f}) format("woff2");unicode-range:${RANGE[set]}}\n`;
}
writeFileSync(new URL('fonts/inter.css', to), css);
for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'manifest.fr.webmanifest', 'manifest.ht.webmanifest']) cpSync(new URL(f, from), new URL(f, to));
cpSync(new URL('@capacitor/core/dist/capacitor.js', lib), new URL('capacitor.js', to));
cpSync(new URL('native/phone.js', import.meta.url), new URL('phone.js', to));
console.log('www is ready');
