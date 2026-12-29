// Makes the one-file preview with example pages: node tools/build-preview.mjs <output.html>
import { readFileSync, writeFileSync } from 'node:fs';
import { rules } from '../api/_prompt.js';

const out = process.argv[2] || 'preview.html';
let html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const swap = (from, to) => {
  if (!html.includes(from)) throw new Error('not found in index.html: ' + from);
  html = html.replace(from, () => to);
};
html = html.replace(/<!-- app-only -->[\s\S]*?<!-- \/app-only -->\n/, '');
swap('const PREVIEW=false', 'const PREVIEW=true');
swap('const RULES=null', 'const RULES=' + rules.toString().replaceAll('</', '<\\/'));
writeFileSync(out, html);
