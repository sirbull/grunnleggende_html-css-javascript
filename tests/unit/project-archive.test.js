import test from 'node:test';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { unzipSync, strFromU8 } from 'fflate';
import { parse } from 'parse5';
import { buildProjectArchive, assetSourcePath, projectDownloadName } from '../../src/core/project-archive.js';

const file = (name, text) => ({ name, text });
const asset = (path, bytes = [0, 255, 128, 1]) => ({ name: path.split('/').at(-1), path, bytes: new Uint8Array(bytes) });
const unpack = result => unzipSync(result.bytes);

test('ZIP contains index.html, exact binary assets and corrected HTML, CSS and JS paths', () => {
  const files = {
    html: file('page.html', '<html><head><link rel="stylesheet" href="css/style.css"><script src="app.js" defer></script></head><body><img src="images/cat%20photo.png?version=1#part"><a download href="documents/notes.pdf">Notes</a></body></html>'),
    css: file('style.css', '@font-face { font-family: demo; src: url("../fonts/demo.woff2"); } body { background: url(../images/cat%20photo.png); }'),
    js: file('app.js', 'const path = "data/info.json"; fetch(path);'),
  };
  const assets = [asset('images/cat photo.png'), asset('fonts/demo.woff2'), asset('documents/notes.pdf'), asset('data/info.json')];
  const result = buildProjectArchive(files, assets);
  const entries = unpack(result);
  assert.deepEqual(Object.keys(entries).sort(), ['index.html', ...assets.map(item => 'assets/' + item.path)].sort());
  for (const item of assets) assert.deepEqual(entries['assets/' + item.path], item.bytes);
  const html = strFromU8(entries['index.html']);
  assert.match(html, /src="assets\/images\/cat%20photo\.png\?version=1#part"/);
  assert.match(html, /href="assets\/documents\/notes\.pdf"/);
  assert.match(html, /url\("assets\/fonts\/demo\.woff2"\)/);
  assert.match(html, /url\("assets\/images\/cat%20photo\.png"\)/);
  assert.match(html, /const path = "assets\/data\/info\.json"/);
  assert.doesNotMatch(html, /src="app\.js"|href="css\/style\.css"/);
  assert.ok(!result.notes.some(note => note.includes('pakkes ikke inn')));
});

test('rewrites srcset, inline styles, SVG fragments and dormant template content', () => {
  const html = '<img srcset="data:image/png;base64,AA== 1x, images/cat.png 2x"><div style="background:url(images/cat.png)"></div><svg><use href="icons.svg#star"></use></svg><template><img src="images/cat.png"></template>';
  const result = buildProjectArchive({ html: file('index.html', html) }, [asset('cat.png'), asset('icons.svg')]);
  assert.match(result.html, /data:image\/png;base64,AA== 1x, assets\/cat\.png 2x/);
  assert.match(result.html, /background:url\(&quot;assets\/cat\.png&quot;\)/);
  assert.match(result.html, /href="assets\/icons\.svg#star"/);
  assert.match(result.html, /<template><img src="assets\/cat\.png"><\/template>/);
});

test('uses full source paths to distinguish identical basenames and rejects ambiguous references', () => {
  const assets = [asset('project/icons/logo.svg'), asset('project/photos/logo.svg')];
  const result = buildProjectArchive({ html: file('index.html', '<img src="icons/logo.svg"><img src="photos/logo.svg">') }, assets);
  assert.match(result.html, /assets\/project\/icons\/logo.svg/);
  assert.match(result.html, /assets\/project\/photos\/logo.svg/);
  assert.throws(() => buildProjectArchive({ html: file('index.html', '<img src="logo.svg">') }, assets), /Flere vedlegg/);
  assert.throws(() => buildProjectArchive({ html: file('index.html', '<p>Test</p>') }, [asset('same.png'), asset('same.png')]), /samme filsti/);
});

test('keeps ZIP entry names safe and does not overwrite case-insensitive filename collisions', () => {
  assert.throws(() => assetSourcePath({ name: 'image.png', path: '../../image.png' }), /Ugyldig filsti/);
  assert.throws(() => assetSourcePath({ name: 'image.png', path: 'C:/image.png' }), /Ugyldig filsti/);
  const result = buildProjectArchive({ html: file('index.html', '<img src="PHOTO.png"><img src="photo.png">') }, [asset('PHOTO.png', [1]), asset('photo.png', [2])]);
  const entries = unpack(result);
  assert.deepEqual(entries['assets/PHOTO.png'], new Uint8Array([1]));
  assert.deepEqual(entries['assets/photo-2.png'], new Uint8Array([2]));
  assert.ok(Object.keys(entries).every(name => !name.includes('..') && !name.startsWith('/')));
});

test('reports missing local resources instead of producing a ZIP with broken image links', () => {
  assert.throws(() => buildProjectArchive({ html: file('index.html', '<img src="missing.png">') }, [asset('other.png')]), /missing.png/);
  assert.throws(() => buildProjectArchive({ css: file('style.css', '') }, [asset('other.png')]), /HTML-fil/);
});

test('preserves CSS comments and strings, and handles parentheses in quoted URLs', () => {
  const css = '/* url(missing.png) */ p::after { content: "url(missing.png)"; } p { background: url("image(1).png"); }';
  const result = buildProjectArchive({ html: file('index.html', '<p>Test</p>'), css: file('style.css', css) }, [asset('image(1).png')]);
  assert.match(result.html, /\/\* url\(missing.png\) \*\//);
  assert.match(result.html, /content: "url\(missing.png\)"/);
  assert.match(result.html, /url\("assets\/image\(1\).png"\)/);
});

test('rewrites static JS file paths without changing comments, regular expressions or raw templates', () => {
  const js = '// photo.png\nconst pattern = /photo\\.png/; const raw = String.raw`photo.png`; const input = "0"; const image = "photo.png";';
  const result = buildProjectArchive({ html: file('index.html', '<p>Test</p>'), js: file('script.js', js) }, [asset('photo.png'), asset('0')]);
  const document = parse(result.html);
  const body = document.childNodes.find(node => node.tagName === 'html').childNodes.find(node => node.tagName === 'body');
  const script = body.childNodes.find(node => node.tagName === 'script').childNodes[0].value;
  assert.match(script, /\/\/ photo.png/);
  assert.match(script, /String.raw`photo.png`/);
  assert.match(script, /const input = "0"/);
  assert.match(script, /const image = "assets\/photo.png"/);
  assert.doesNotThrow(() => new Script(script));
});

test('keeps remote resources as links and corrects base URLs for an unpacked project', () => {
  const result = buildProjectArchive({ html: file('index.html', '<base href="/old/"><img src="https://example.com/image.png"><img src="photo.png">') }, [asset('photo.png')]);
  assert.match(result.html, /<base href="\.\/">/);
  assert.match(result.html, /https:\/\/example.com\/image.png/);
  assert.match(result.html, /src="assets\/photo.png"/);
  assert.ok(result.notes.some(note => note.includes('internett')));
});

test('download extensions follow whether the project includes attachments', () => {
  assert.equal(projectDownloadName('innlevering.html', true), 'innlevering.zip');
  assert.equal(projectDownloadName('Prosjekt.zip', false), 'Prosjekt.html');
  assert.equal(projectDownloadName('', true), 'innlevering.zip');
});
