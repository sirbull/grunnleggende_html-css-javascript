import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSteps, renderMarkdown, markExamples, stepCode, resolveStepCode, EXAMPLE_TOKEN } from '../../src/core/content.js';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { parseRoute, findLesson } from '../../src/core/router.js';
import { searchEntries } from '../../src/core/reference-search.js';

test('step metadata, fences and duplicate ids', () => {
  const source = ':::step {"id":"one","highlight":"h1"}\n## Hei\n```html\n:::step literal\n```\n:::';
  assert.equal(parseSteps(source)[0].highlight, 'h1');
  assert.throws(() => parseSteps(source + '\n' + source), /Duplisert/);
  assert.throws(() => parseSteps(':::step {"id":"x"}\nmissing'), /avsluttende/);
  assert.throws(() => parseSteps('tekst uten steg'), /lesesteg/);
});
test('raw HTML is inert and shared examples preserve code', () => {
  assert.match(renderMarkdown('<script>alert(1)</script>'), /&lt;script&gt;/);
  const lines = markExamples('Tekst\n:::example js\n:::example cs').split('\n');
  assert.equal(lines[1].match(EXAMPLE_TOKEN)[1], 'js');
  assert.equal(lines[2], ':::example cs');
});
test('a step can show its own version of one example file', () => {
  const { markdown, files } = stepCode('Feilen:\n\n```js example\nconsole.log(prs);\n```\n\nVanlig:\n```js\nlet x;\n```');
  assert.deepEqual(files, { js: 'console.log(prs);\n' });
  assert.match(markdown, /^:::example js$/m);
  assert.match(markdown, /```js\nlet x;/);
  assert.doesNotMatch(markdown, /prs/);
  assert.deepEqual(stepCode('```js\nkode\n```').files, {});
});
test('hash routes and missing content', () => {
  assert.deepEqual(parseRoute('#/html/basic/intro'), { kind: 'lesson', section: 'html', track: 'basic', lesson: 'intro' });
  assert.equal(parseRoute('#/reference/css-class?q=.h2').id, 'css-class');
  assert.equal(parseRoute('#/%bad').kind, 'missing');
  assert.equal(findLesson({ sections: [] }, parseRoute('#/a/b/c')), null);
});

test('project additions show the new part while retaining previous files', () => {
  const original = { html: '<main><!-- next section --></main>', css: 'body { margin: 0; }', js: '' };
  const first = resolveStepCode('```css append\n.taster { display: grid; }\n```', original);
  assert.deepEqual(first.displayFiles, { css: '.taster { display: grid; }\n' });
  assert.match(first.files.css, /body[\s\S]*\.taster/);
  assert.equal(original.css, 'body { margin: 0; }');
  const second = resolveStepCode('```html append\n<output>0</output>\n```', first.files);
  assert.equal(second.files.html, '<main><output>0</output>\n<!-- next section --></main>');
  const third = resolveStepCode('```html append\n<button>7</button>\n```', second.files);
  assert.match(third.files.html, /<output>0<\/output>[\s\S]*<button>7<\/button>[\s\S]*<!-- next section -->/);
  assert.equal(third.files.css, first.files.css);
  const indented = resolveStepCode('```html append\n<div>\n  <output>0</output>\n</div>\n```', { ...original, html: '<main>\n  <!-- next section -->\n</main>' });
  assert.equal(indented.files.html, '<main>\n  <div>\n    <output>0</output>\n  </div>\n  <!-- next section -->\n</main>');
  const keys = resolveStepCode('```html append keys\n<button>7</button>\n```', { ...original, html: '<main><div class="keys"><!-- next keys --></div><!-- next section --></main>' });
  assert.equal(keys.files.html, '<main><div class="keys"><button>7</button>\n<!-- next keys --></div><!-- next section --></main>');
  assert.throws(() => resolveStepCode('```html append\n<p>x</p>\n```', { ...original, html: '' }), /next section/);
  assert.throws(() => stepCode('```js append keys\nlet number;\n```'), /html append/);
  assert.throws(() => stepCode('```js append\nlet x;\n```\n```js append\nlet y;\n```'), /Flere kodeblokker/);
});

test('calculator steps stay small and build the complete runnable example', () => {
  const steps = parseSteps(readFileSync('public/content/combined/advanced/project-calculator.md', 'utf8'));
  let built = { html: '', css: '', js: '' };
  for (const step of steps) {
    if (step.complete) continue;
    const resolved = resolveStepCode(step.markdown, built);
    built = resolved.files;
    for (const code of Object.values(resolved.displayFiles)) {
      assert.ok(code.trim().split('\n').length <= 24, `${step.id}: for mye kode i ett steg`);
    }
    assert.doesNotThrow(() => new Script(built.js), step.id);
  }
  const normalize = source => source.replace(/\r\n/g, '\n').split('\n').map(line => line.trim()).filter(Boolean).join('\n');
  for (const [language, name] of [['html','index.html'],['css','style.css'],['js','script.js']]) {
    const original = readFileSync(`public/examples/combined/project-calculator/${name}`, 'utf8');
    assert.equal(normalize(built[language]), normalize(original), language);
  }
});

test('calculator source uses English names and comments', () => {
  const files = ['index.html', 'style.css', 'script.js'].map(name => readFileSync(`public/examples/combined/project-calculator/${name}`, 'utf8'));
  for (const source of files) {
    assert.doesNotMatch(source, /[æøåÆØÅ]/);
    assert.doesNotMatch(source, /\b(?:tall|resultat|regnestykke|melding|knapp|knapper|taster|siffer|sifre|nullstill|prosent|verksted|kalkulator|neste del)\b/);
  }
});

test('moved lessons accept only explicitly preserved old levels', () => {
  const lesson = { id: 'loops', previousTracks: ['intermediate'] };
  const manifest = { sections: [{ id: 'javascript', tracks: [
    { id: 'basic', lessons: [lesson] }, { id: 'intermediate', lessons: [] }
  ] }] };
  const found = findLesson(manifest, parseRoute('#/javascript/intermediate/loops'));
  assert.equal(found.lesson, lesson);
  assert.equal(found.track.id, 'basic');
  assert.equal(findLesson(manifest, parseRoute('#/javascript/advanced/loops')), null);
  assert.equal(findLesson(manifest, parseRoute('#/html/intermediate/loops')), null);
});
test('search distinguishes punctuation and natural phrases', () => {
  const entries = [
    { id: 'type', title: 'Element', sortTitle: 'Element', category: 'css', displayCode: 'h2', short: 'Overskrift', aliases: ['<h2>'] },
    { id: 'class', title: 'Klasse', sortTitle: 'Class', category: 'css', displayCode: '.h2', aliases: ['class inni class'], short: 'En klasse velger et kort inni en gruppe' },
  ];
  assert.equal(searchEntries(entries, '.h2')[0].id, 'class');
  assert.equal(searchEntries(entries, '<h2>')[0].id, 'type');
  assert.equal(searchEntries(entries, 'class inni class')[0].id, 'class');
  assert.equal(searchEntries(entries, '', 'html').length, 0);
});

test('reference search finds loose Norwegian phrasing and ranks the best article first', () => {
  const manifest = JSON.parse(readFileSync('public/content/reference/manifest.json', 'utf8'));
  const entries = manifest.files.flatMap(file => JSON.parse(readFileSync(`public/${file}`, 'utf8')));
  const first = query => searchEntries(entries, query)[0]?.id;
  assert.equal(first('hvordan lager jeg en lenke'), 'html-a');
  assert.equal(first('lenker'), 'html-a');
  assert.equal(first('runde hjørner'), 'css-border-radius');
  assert.equal(first('ved siden av hverandre'), 'css-flexbox');
  assert.equal(first('siden laster på nytt'), 'dom-prevent');
  assert.equal(first('popup'), 'html-dialog');
  assert.equal(first('lagre i nettleseren'), 'dom-storage');
  assert.equal(first('fetsh'), 'dom-fetch');
  assert.equal(first('margn'), 'css-margin');
  assert.equal(first('tabell'), 'html-table');
  assert.equal(first('h2'), 'html-h2');
  // Generelle ord skal gi et utvalg, ikke hele ordlisten.
  for (const query of ['html', 'tekst', 'knapp', 'liste', 'farge']) assert.ok(searchEntries(entries, query).length <= 20, query);
});

test('every reference article has its own project, examples and search words', () => {
  const manifest = JSON.parse(readFileSync('public/content/reference/manifest.json', 'utf8'));
  for (const entry of manifest.files.flatMap(file => JSON.parse(readFileSync(`public/${file}`, 'utf8')))) {
    assert.match(entry.example || '', /^examples\/reference\/[a-z0-9-]+$/, entry.id);
    assert.ok(entry.projectTitle && entry.tryIt, `${entry.id} mangler prosjekttekst`);
    assert.ok(entry.examples?.length >= 1, `${entry.id} mangler eksempler`);
    assert.ok(entry.keywords?.length >= 3, `${entry.id} har for få nøkkelord`);
  }
});
