import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bundleProject, groupFiles, downloadName, fileKind } from '../../src/core/file-bundle.js';

const file = (name, text) => ({ name, text });

test('selects one file per language, regardless of selection order or extension case', () => {
  const js = file('APP.JS', ''), css = file('Design.CSS', ''), html = file('side.HTM', '');
  assert.deepEqual(groupFiles([js, html, css]), { html, css, js });
  assert.equal(fileKind('module.mjs'), 'js');
  assert.throws(() => groupFiles([css, file('other.css', '')]), /bare én CSS/);
  assert.throws(() => groupFiles([css], 'html'), /HTML-fil i denne boksen/);
  const image = file('image.png', '');
  assert.deepEqual(groupFiles([image]), { assets: [image] });
  assert.throws(() => groupFiles([image], 'html'), /HTML-fil i denne boksen/);
  assert.throws(() => groupFiles([html], 'assets'), /kodeboksene/);
});

test('embeds the complete calculator, including its head script with defer', () => {
  const folder = 'public/examples/combined/project-calculator/';
  const files = Object.fromEntries([['html','index.html'],['css','style.css'],['js','script.js']].map(([kind, name]) => [kind, file(name, readFileSync(folder + name, 'utf8'))]));
  const result = bundleProject(files);
  assert.ok(result.html.includes(files.css.text));
  assert.ok(result.html.includes(files.js.text));
  assert.doesNotMatch(result.html, /(?:href="style\.css"|src="script\.js")/);
  assert.match(result.html, /<meta charset="utf-8">/);
  assert.ok(result.html.indexOf('<script>') > result.html.indexOf('<main'));
  assert.deepEqual(result.notes, []);
});

test('matches paths and queries, or uses the sole reference for a renamed file', () => {
  const result = bundleProject({
    html: file('index.html', '<link id="design" media="screen" rel="stylesheet" href="./css/design.css?v=1"><script src="./js/app.js#v2"></script>'),
    css: file('design.css', 'body { color: green; }'), js: file('renamed.js', 'window.ready = true;'),
  });
  assert.match(result.html, /<style id="design" media="screen">/);
  assert.match(result.html, /window.ready = true;/);
  assert.doesNotMatch(result.html, /src="\.\/js/);
});

test('adds unlinked files, preserves existing inline code and supports HTML alone', () => {
  const result = bundleProject({ html: file('index.html', '<h1>Ærlig øvelse</h1><script>window.original = 1;</script>'), css: file('style.css', 'h1 { color: blue; }'), js: file('app.js', 'window.extra = 2;') });
  assert.match(result.html, /^<!DOCTYPE html>/i);
  assert.match(result.html, /Ærlig øvelse/);
  assert.match(result.html, /window.original = 1;/);
  assert.match(result.html, /window.extra = 2;/);
  assert.match(result.html, /color: blue/);
  assert.match(bundleProject({ html: file('side.html', '<p>Hei</p>') }).html, /<p>Hei<\/p>/);
  assert.throws(() => bundleProject({ html: file('empty.html', '  ') }), /inneholder kode/);
});

test('reports missing local files and ambiguous multiple references', () => {
  assert.throws(() => bundleProject({ html: file('index.html', '<link rel="stylesheet" href="style.css">') }), /Velg CSS-filen også/);
  assert.throws(() => bundleProject({ html: file('index.html', '<script src="app.js"></script>') }), /Velg JavaScript-filen også/);
  assert.throws(() => bundleProject({ html: file('index.html', '<script src="a.js"></script><script src="b.js"></script>'), js: file('a.js', '') }), /flere JavaScript-filer/);
});

test('HTML is required while CSS and JavaScript can each be omitted', () => {
  const html = file('index.html', '<h1>Exercise</h1>');
  const css = file('style.css', 'h1 { color: green; }');
  const js = file('script.js', 'window.exerciseReady = true;');
  const htmlOnly = bundleProject({ html }).html;
  assert.doesNotMatch(htmlOnly, /<(?:style|script)\b/);
  const withCss = bundleProject({ html, css }).html;
  assert.ok(withCss.includes(css.text));
  assert.doesNotMatch(withCss, /<script\b/);
  const withJs = bundleProject({ html, js }).html;
  assert.ok(withJs.includes(js.text));
  assert.doesNotMatch(withJs, /<style\b/);
  assert.throws(() => bundleProject({ css, js }), /Velg en HTML-fil/);
});

test('preserves raw end-tag strings exactly with self-contained data URLs', () => {
  const js = 'window.message = String.raw`</ScRiPt> og æøå <!--`;';
  const css = 'p::after { content: "</StYlE>"; }';
  const result = bundleProject({ html: file('index.html', '<p>Test</p>'), js: file('app.js', js), css: file('style.css', css) });
  const scriptUrl = result.html.match(/src="(data:text\/javascript[^\"]+)"/)[1];
  const styleUrl = result.html.match(/href="(data:text\/css[^\"]+)"/)[1];
  assert.equal(decodeURIComponent(scriptUrl.split(',')[1]), js);
  assert.equal(decodeURIComponent(styleUrl.split(',')[1]), css);
});

test('keeps module and async semantics and reports additional resources', () => {
  const module = bundleProject({ html: file('index.html', '<script type="module" src="app.js"></script>'), js: file('app.js', 'window.moduleLoaded = true;') });
  assert.match(module.html, /<script type="module">/);
  const async = bundleProject({ html: file('index.html', '<script async src="app.js"></script>'), js: file('app.js', 'window.asyncLoaded = true;') });
  assert.match(async.html, /<script async="" src="data:text\/javascript/);
  const resources = bundleProject({ html: file('index.html', '<img src="foto.png"><script src="https://example.com/remote.js"></script>') });
  assert.equal(resources.notes.length, 1);
  assert.match(resources.html, /https:\/\/example.com\/remote.js/);
});

test('uses a safe HTML download filename', () => {
  assert.equal(downloadName('  Min øvelse  '), 'Min øvelse.html');
  assert.equal(downloadName('side.HTM'), 'side.HTM');
  assert.equal(downloadName(''), 'innlevering.html');
  assert.equal(downloadName('../min:fil.js'), '..-min-fil.js.html');
});

test('already embedded images do not produce an additional-resource notice', () => {
  const result = bundleProject({ html: file('index.html', '<img src="data:image/png;base64,AA==">'), css: file('style.css', 'body { background-image: url("data:image/png;base64,AA=="); }') });
  assert.deepEqual(result.notes, []);
});
