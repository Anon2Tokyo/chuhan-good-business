/**
 * Modular Web / TapTap H5 MiniGame builder.
 * Outputs a clean `dist/` directory with external assets (no 14MB Base64 monolith),
 * async binary fetch for `roster.bin`, and TapTap H5 bridge injection.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const GAME_DIR = path.join(SRC, 'game');
const DIST = path.join(ROOT, 'dist');

const readText = (p) => fs.readFileSync(p, 'utf8');

function copyDir(from, to, filter = () => true) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const srcPath = path.join(from, entry.name);
    const dstPath = path.join(to, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, dstPath, filter);
    } else if (filter(entry.name)) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

// 1. Clean dist/
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// 2. Load catalog metadata via sim/tech to build external asset URL maps
global.window = global;
for (const file of ['engine', 'sim', 'tech']) {
  require(path.join(GAME_DIR, file + '.js'));
}

const artKeys = new Set([
  ...WG.hardware.map((item) => item.art),
  ...WG.DEFENSES.map((d) => 'defense-' + d.id),
  ...WG.UPGRADES.map((u) => 'upgrade-' + u.id)
]);

const artMap = {};
for (const key of artKeys) {
  const filename = key + '.webp';
  const full = path.join(SRC, 'assets', filename);
  if (!fs.existsSync(full)) {
    throw new Error('Missing art asset: ' + full);
  }
  artMap[key] = 'assets/' + filename;
}

const soundMap = {};
for (const f of fs.readdirSync(path.join(SRC, 'sfx'))) {
  if (/\.(wav|mp3|ogg)$/i.test(f)) {
    const id = f.replace(/\.(wav|mp3|ogg)$/i, '');
    soundMap[id] = 'sfx/' + f;
  }
}

// 3. Copy external assets (assets, sfx, fonts, roster.bin)
copyDir(path.join(SRC, 'assets'), path.join(DIST, 'assets'), (name) => name.endsWith('.webp') || name.endsWith('.png'));
copyDir(path.join(SRC, 'sfx'), path.join(DIST, 'sfx'), (name) => /\.(wav|mp3|ogg)$/i.test(name));
copyDir(path.join(SRC, 'fonts'), path.join(DIST, 'fonts'), (name) => name.endsWith('.woff2') || name.endsWith('.txt'));
fs.copyFileSync(path.join(SRC, 'roster.bin'), path.join(DIST, 'roster.bin'));
fs.copyFileSync(path.join(SRC, 'tap-bridge.js'), path.join(DIST, 'tap-bridge.js'));

// 4. Build external stylesheet (fonts loaded via relative URL, not Base64)
const fontCss = [
  ['Anton', 400, 'anton'],
  ['Plex', 500, 'mono500'],
  ...[600, 700, 800].map((w) => ['Barlow', w, 'barlow' + w])
]
  .map(([name, w, f]) => `@font-face{font-family:${name};font-weight:${w};src:url("fonts/${f}.woff2") format("woff2")}`)
  .join('\n');

const styleCss = fontCss + '\n' + readText(path.join(SRC, 'style.css')).replaceAll('url(ART)', 'url("assets/convoy.webp")');
fs.writeFileSync(path.join(DIST, 'style.css'), styleCss);

// 5. Build game.bundle.js (logic + shaders, assets referenced by URL)
const logoSvg = readText(path.join(SRC, 'mark.svg'));
const rosterGlsl = readText(path.join(SRC, 'roster.glsl'));

const gameModules = [
  'engine',
  'traffic',
  'freight',
  'sim',
  'tech',
  'shaders',
  'models',
  'satellite',
  'roster',
  'renderer',
  'audio',
  'icons',
  'chart',
  'analytics-stub',
  'ui',
  'controller'
];

const bundleHeader =
  `window.art=${JSON.stringify(artMap)};\n` +
  `window.emblem=${JSON.stringify(logoSvg)};\n` +
  `window.unitSounds=${JSON.stringify(soundMap)};\n`;

const bundleBody = gameModules
  .map((name) =>
    readText(path.join(GAME_DIR, name + '.js')).replace('/*ROSTER*/', () => rosterGlsl)
  )
  .join('\n;\n');

fs.writeFileSync(path.join(DIST, 'game.bundle.js'), bundleHeader + bundleBody);

// 6. Build thin index.html that preloads roster.bin with progress then boots game.bundle.js
const faviconB64 = Buffer.from(logoSvg.replace('currentColor', '#d4a34f')).toString('base64');
const bootScript = `
(async function boot() {
  const screenEl = document.querySelector('#screen .loading');
  try {
    if (screenEl) screenEl.textContent = '正在运送辎重与兵模…';
    const resp = await fetch('roster.bin');
    if (!resp.ok) throw new Error('模型包加载失败: HTTP ' + resp.status);
    const buf = await resp.arrayBuffer();
    window.rosterBytes = new Uint8Array(buf);
    if (screenEl) screenEl.textContent = '正在展开沙盘…';
    const s = document.createElement('script');
    s.src = 'game.bundle.js';
    s.onerror = () => {
      if (screenEl) screenEl.textContent = '主脚本加载失败，请刷新重试。';
    };
    document.body.appendChild(s);
  } catch (err) {
    if (screenEl) screenEl.textContent = '初始化失败：' + (err && err.message ? err.message : err);
    console.error(err);
  }
})();
`;

let indexHtml = readText(path.join(SRC, 'index.html'));
indexHtml = indexHtml
  .replace('<title>战争是门好生意 • 现代战争</title>', '<title>楚汉争霸是门好生意</title>')
  .replace('FAVICON', faviconB64)
  .replace('<style>/*STYLES*/</style>', '<link rel="stylesheet" href="style.css">')
  .replace(
    '<script>/*BUNDLE*/</script>',
    '<script src="tap-bridge.js"></script>\n<script>' + bootScript + '</script>'
  );

fs.writeFileSync(path.join(DIST, 'index.html'), indexHtml);

const htmlSize = fs.statSync(path.join(DIST, 'index.html')).size;
const bundleSize = fs.statSync(path.join(DIST, 'game.bundle.js')).size;
const rosterSize = fs.statSync(path.join(DIST, 'roster.bin')).size;
console.log(
  `[build-web] Done! index.html=${(htmlSize / 1024).toFixed(1)}KB, ` +
  `game.bundle.js=${(bundleSize / 1024).toFixed(1)}KB, ` +
  `roster.bin=${(rosterSize / 1024 / 1024).toFixed(2)}MB, ` +
  `art=${artKeys.size}, sfx=${Object.keys(soundMap).length}`
);
