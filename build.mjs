/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// One file that opens with a double click, online or not, on a Mac or a PC.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const slim = { name: 'slim', setup(b) { b.onLoad({ filter: /katex\.min\.css$/ }, a => ({ contents: readFileSync(a.path, 'utf8').replace(/,url\([^)]*\.woff\) format\("woff"\)/g, '').replace(/,url\([^)]*\.ttf\) format\("truetype"\)/g, ''), loader: 'css' })); } };
const o = { bundle: true, minify: true, write: false, legalComments: 'none', target: ['safari16', 'chrome110', 'edge110', 'firefox115'], plugins: [slim], loader: { '.woff2': 'dataurl' }, logLevel: 'warning' };
const [js, css] = await Promise.all([build({ ...o, entryPoints: ['src/main.js'], format: 'iife' }), build({ ...o, entryPoints: ['src/ui/style.css'] })]);
// The playable file travels alone, so it carries every license with it.
const legal = ['LICENSE', 'LICENSES/PolyForm-Noncommercial-1.0.0.md', 'THIRD-PARTY-NOTICES.txt'].map(f => readFileSync(f, 'utf8')).join('\n\n');
if (/<\/script/i.test(legal)) throw new Error('license text would break the page');
const T = f => f.outputFiles[0].text;
writeFileSync('Play Before Morrow.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="author" content="Revanth Kolla"><meta name="tdm-reservation" content="1"><meta name="robots" content="noai, noimageai"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Before Morrow</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23131a33'/%3E%3Ccircle cx='16' cy='16' r='11' fill='%23ffd79a'/%3E%3Cpath d='M16 16V7M16 16L13.6 8' stroke='%23131a33' stroke-width='2'/%3E%3C/svg%3E"><style>${T(css)}</style></head><body><canvas id="c"></canvas><div id="hud"></div><div id="study"></div><div id="watch"></div><div id="menu"></div><div id="over"></div><script type="text/plain" id="licenses">${legal}</script><noscript>This needs JavaScript.</noscript><script src="private/study-refs.js"></script><script>${T(js)}</script></body></html>`);
console.log('built', (T(js).length / 1e6).toFixed(2), 'MB js,', (T(css).length / 1e6).toFixed(2), 'MB css');
