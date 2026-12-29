// Un ícono por tipo de archivo asociado (md, txt, json, yaml), para "Abrir con SharpMD" en el explorador del
// sistema: al revés del ícono de la app (ficha lima, trazo oscuro), acá va ficha oscura con el trazo de siempre,
// y abajo una etiqueta con la extensión, para distinguir un tipo de otro de un vistazo. Windows los toma de
// desktop/src-tauri/windows/hooks.nsh (DefaultIcon por tipo, ver bundle.resources en tauri.conf.json); macOS y
// Linux por ahora siguen con el ícono único de la app.
// Usage: node tools/build-filetype-icons.mjs
// Escribe el SVG y los PNG de cada uno en desktop/src-tauri/icons/filetypes/. Los PNG son un paso intermedio: se
// convierten a .ico a mano (p.ej. con el paquete "png-to-ico") y se commitea solo el .ico; no hace falta
// commitear los PNG.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(root, 'tests', 'package.json'))('playwright-core');

const INK = '#14161a', PAPER = '#f3f5f8', LIME = '#c5f467';
// El mismo trazo de icons/logo.svg: un número sign de cuatro barras y un cursor de bloque a su lado.
const HASH = [[14.5, 17, 6, 30], [26.5, 17, 6, 30], [8.5, 23.25, 30, 6], [8.5, 34.75, 30, 6]];
const CURSOR = [43.5, 15, 11, 34];
const rect = (r, rx, fill) => '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" rx="' + rx + '"' + (fill ? ' fill="' + fill + '"' : '') + '/>';

function svg(label) {
  const box = 64;
  const tile = '<rect width="' + box + '" height="' + box + '" rx="' + (15 * box / 64) + '" fill="' + INK + '"/>';
  // El trazo corrido para arriba y achicado, para dejar lugar a la etiqueta abajo.
  const mark = '<g transform="translate(32 25) scale(0.74) translate(-31.5 -32)"><g fill="' + PAPER + '">' + HASH.map((r) => rect(r, 1.3)).join('') + '</g>' + rect(CURSOR, 2.4, LIME) + '</g>';
  const tagW = Math.min(56, 15 + label.length * 9.4), tagX = (box - tagW) / 2;
  const tag = '<rect x="' + tagX + '" y="47" width="' + tagW + '" height="13" rx="6.5" fill="' + LIME + '"/>' +
    '<text x="' + (box / 2) + '" y="56.3" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="9" letter-spacing="0.4" fill="' + INK + '">' + label + '</text>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + box + ' ' + box + '">' + tile + mark + tag + '</svg>';
}

const TYPES = [['md', 'MD'], ['txt', 'TXT'], ['json', 'JSON'], ['yaml', 'YAML']];
const dir = path.join(root, 'desktop', 'src-tauri', 'icons', 'filetypes');
fs.mkdirSync(dir, { recursive: true });
const OUT = [];
for (const [ext, label] of TYPES) {
  fs.writeFileSync(path.join(dir, ext + '.svg'), svg(label) + '\n');
  for (const n of [16, 32, 48, 128, 256]) OUT.push([path.join(dir, ext + '-' + n + '.png'), n, svg(label)]);
}

const b = await chromium.launch({ executablePath: process.env.CHROME_BIN || chromium.executablePath() });
try {
  const pg = await b.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
  for (const [file, n, markup] of OUT) {
    await pg.setContent('<!doctype html><style>html, body { margin: 0; background: transparent; } svg { display: block; width: ' + n + 'px; height: ' + n + 'px; }</style>' + markup);
    await pg.screenshot({ path: file, clip: { x: 0, y: 0, width: n, height: n }, omitBackground: true });
    console.log(path.relative(root, file) + ' · ' + n + ' px · ' + fs.statSync(file).size + ' B');
  }
} finally { await b.close(); }
