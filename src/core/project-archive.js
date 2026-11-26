import { parse, serialize, defaultTreeAdapter as tree } from 'parse5';
import { parser as javascriptParser } from '@lezer/javascript';
import { zipSync, strToU8 } from 'fflate';
import { bundleProject, downloadName } from './file-bundle.js';

export function assetSourcePath(file) {
  const path = (file.path || file.webkitRelativePath || file.name).replace(/\\/g, '/');
  if (/^(?:\/|[a-z]:)|[\u0000-\u001f]/i.test(path) || path.split('/').includes('..')) throw new Error(`Ugyldig filsti for «${file.name}». Velg filen på nytt.`);
  const normalized = path.split('/').filter(part => part && part !== '.').join('/');
  if (!normalized) throw new Error('Et vedlegg mangler filnavn.');
  return normalized;
}

export function projectDownloadName(value, withAssets = false) {
  const base = value.trim().replace(/\.(?:html?|zip)$/i, '');
  const htmlName = downloadName(base);
  return withAssets ? htmlName.replace(/\.html?$/i, '.zip') : htmlName;
}

function visit(root, callback) {
  callback(root);
  for (const child of root.childNodes || []) visit(child, callback);
  if (root.content) visit(root.content, callback);
}

const attribute = (node, name) => node.attrs?.find(item => item.name === name)?.value;
const isLocal = value => value && !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(value.trim());
const lastPart = path => path.split('/').at(-1);

function decodedPath(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}

function resolvePath(base, path) {
  const parts = path.startsWith('/') ? [] : base.split('/').slice(0, -1);
  for (const part of path.replace(/\\/g, '/').split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return parts.join('/');
}

function safeAssetPath(sourcePath, used) {
  const parts = sourcePath.replace(/^assets\//i, '').split('/').map(part => {
    let safe = part.replace(/[<>:"|?*\u0000-\u001f]/g, '-').replace(/[. ]+$/, '') || 'file';
    if (/^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(safe)) safe = '_' + safe;
    return safe;
  });
  const path = 'assets/' + parts.join('/');
  let candidate = path, number = 2;
  while (used.has(candidate.toLowerCase())) {
    const dot = path.lastIndexOf('.');
    const extension = dot > path.lastIndexOf('/') ? path.slice(dot) : '';
    const stem = extension ? path.slice(0, dot) : path;
    candidate = `${stem}-${number++}${extension}`;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}

function decodeCss(value) {
  return value.replace(/\\(?:([a-f\d]{1,6})\s?|([\s\S]))/gi, (_, hex, character) => hex ? String.fromCodePoint(Math.min(parseInt(hex, 16), 0x10ffff) || 0xfffd) : character);
}

function rewriteCss(source, base, resolve) {
  // Skip comments and ordinary strings; only URL functions and imports name resources.
  const tokens = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\burl\(\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|((?:\\.|[^)\\])*))\s*\)|@import\s+(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)')/gi;
  return source.replace(tokens, (whole, doubleUrl, singleUrl, plainUrl, doubleImport, singleImport) => {
    const raw = doubleUrl ?? singleUrl ?? plainUrl ?? doubleImport ?? singleImport;
    if (raw === undefined) return whole;
    const original = decodeCss(raw.trim());
    const rewritten = resolve(original, base, true);
    if (rewritten === original) return whole;
    const quoted = JSON.stringify(rewritten);
    return doubleImport !== undefined || singleImport !== undefined ? '@import ' + quoted : 'url(' + quoted + ')';
  });
}

function rewriteSrcset(source, base, resolve) {
  const candidates = [];
  let position = 0;
  while (position < source.length) {
    while (/[\s,]/.test(source[position] || '') && position < source.length) position++;
    const start = position;
    while (position < source.length && !/\s/.test(source[position])) position++;
    let url = source.slice(start, position);
    if (!url) break;
    if (url.endsWith(',')) {
      url = url.replace(/,+$/, '');
      candidates.push(resolve(url, base, true));
      continue;
    }
    const descriptorStart = position;
    while (position < source.length && source[position] !== ',') position++;
    const descriptor = source.slice(descriptorStart, position).trim();
    candidates.push(resolve(url, base, true) + (descriptor ? ' ' + descriptor : ''));
    position++;
  }
  return candidates.join(', ');
}

function decodeJsString(value) {
  const escapes = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', 0: '\0' };
  return value.replace(/\\(?:u\{([a-f\d]+)\}|u([a-f\d]{4})|x([a-f\d]{2})|(\r\n|[\n\r])|([\s\S]))/gi,
    (_, point, unicode, hex, newline, character) => {
      if (newline) return '';
      if (point || unicode || hex) return String.fromCodePoint(parseInt(point || unicode || hex, 16));
      return escapes[character] ?? character;
    });
}

function rewriteJavaScript(source, base, resolve) {
  const changes = [];
  const cursor = javascriptParser.parse(source).cursor();
  do {
    const node = cursor.node;
    if (node.name !== 'String' && node.name !== 'TemplateString') continue;
    const literal = source.slice(node.from, node.to);
    if (node.name === 'TemplateString' && (literal.includes('${') || node.parent?.name === 'TaggedTemplateExpression')) continue;
    const path = decodeJsString(literal.slice(1, -1));
    const before = source.slice(Math.max(0, node.from - 100), node.from);
    const required = /(?:\.(?:src|href|poster)\s*=\s*|\b(?:fetch|new\s+(?:URL|Audio))\s*\(\s*)$/.test(before);
    // Ordinary strings such as '0' are data. Only path-like strings may point to an attachment.
    if (!required && !/\/|\.[a-z\d]{1,8}(?:[?#].*)?$/i.test(path)) continue;
    const rewritten = resolve(path, base, required);
    if (rewritten !== path) changes.push({ from: node.from, to: node.to, text: JSON.stringify(rewritten) });
  } while (cursor.next());
  for (const change of changes.reverse()) source = source.slice(0, change.from) + change.text + source.slice(change.to);
  return source;
}

export function buildProjectArchive(files, assets) {
  if (!files.html?.text.trim()) throw new Error('Velg en HTML-fil som inneholder kode.');
  const used = new Set(), paths = new Set();
  const records = assets.map(asset => {
    const sourcePath = assetSourcePath(asset);
    if (paths.has(sourcePath)) throw new Error(`To vedlegg har samme filsti: «${sourcePath}».`);
    paths.add(sourcePath);
    if (!(asset.bytes instanceof Uint8Array) && !(asset.bytes instanceof ArrayBuffer)) throw new Error(`«${asset.name}» er ikke ferdig lest. Velg filen på nytt.`);
    return { sourcePath, archivePath: safeAssetPath(sourcePath, used), bytes: new Uint8Array(asset.bytes) };
  });
  const missing = new Set(), remote = new Set();
  function resolve(url, base, required = false) {
    if (!isLocal(url)) {
      if (required && /^(?:https?:|\/\/)/i.test(url || '')) remote.add(url);
      return url;
    }
    const separator = url.search(/[?#]/);
    const pathname = decodedPath(separator < 0 ? url : url.slice(0, separator));
    const suffix = separator < 0 ? '' : url.slice(separator);
    const target = resolvePath(base, pathname);
    const direct = resolvePath('', pathname);
    let matches = records.filter(record => record.sourcePath === target || record.sourcePath === direct);
    if (!matches.length) matches = records.filter(record => [target, direct].some(path => path && record.sourcePath.endsWith('/' + path)));
    if (!matches.length) matches = records.filter(record => lastPart(record.sourcePath).toLowerCase() === lastPart(target).toLowerCase());
    if (matches.length > 1) throw new Error(`Flere vedlegg passer til «${url}». Bruk ulike filnavn eller behold mappestiene i koblingene.`);
    if (!matches.length) {
      if (required) missing.add(url);
      return url;
    }
    return matches[0].archivePath.split('/').map(encodeURIComponent).join('/') + suffix;
  }

  const document = parse(files.html.text);
  const htmlPath = files.html.path || files.html.name;
  let cssBase = files.css?.path?.includes('/') ? files.css.path : files.css?.name;
  visit(document, node => {
    if (node.tagName === 'link' && (attribute(node, 'rel') || '').toLowerCase().split(/\s+/).includes('stylesheet') && isLocal(attribute(node, 'href'))) {
      const href = attribute(node, 'href');
      if (files.css && (!cssBase?.includes('/') || lastPart(decodedPath(href.split(/[?#]/)[0])) === files.css.name)) cssBase = resolvePath(htmlPath, decodedPath(href.split(/[?#]/)[0]));
    }
  });
  visit(document, node => {
    if (!node.tagName) return;
    if (node.tagName === 'base') {
      const href = node.attrs.find(item => item.name === 'href');
      if (href) href.value = './';
    }
    for (const item of node.attrs) {
      if (item.name === 'style') item.value = rewriteCss(item.value, htmlPath, resolve);
      else if (item.name === 'srcset') item.value = rewriteSrcset(item.value, htmlPath, resolve);
      else if (['src', 'poster', 'data', 'background'].includes(item.name) && node.tagName !== 'script') item.value = resolve(item.value, htmlPath, true);
      else if (item.name === 'href' && node.tagName !== 'base' && !(node.tagName === 'link' && (attribute(node, 'rel') || '').toLowerCase().split(/\s+/).includes('stylesheet'))) {
        const required = ['link', 'image', 'use'].includes(node.tagName) || node.attrs.some(item => item.name === 'download');
        item.value = resolve(item.value, htmlPath, required);
      }
    }
    if (node.tagName === 'style' || (node.tagName === 'script' && !attribute(node, 'src') && /^(?:|module|(?:text|application)\/(?:javascript|ecmascript))$/i.test(attribute(node, 'type') || ''))) {
      const source = (node.childNodes || []).map(child => child.value || '').join('');
      const text = node.tagName === 'style' ? rewriteCss(source, htmlPath, resolve) : rewriteJavaScript(source, htmlPath, resolve);
      node.childNodes = [];
      tree.insertText(node, text);
    }
  });
  const rewritten = { ...files, html: { ...files.html, text: serialize(document) } };
  if (files.css) rewritten.css = { ...files.css, text: rewriteCss(files.css.text, cssBase || htmlPath, resolve) };
  if (files.js) rewritten.js = { ...files.js, text: rewriteJavaScript(files.js.text, htmlPath, resolve) };
  if (missing.size) throw new Error(`Disse lokale vedleggene mangler: ${[...missing].map(path => `«${path}»`).join(', ')}. Velg dem før du lager ZIP-filen.`);

  const result = bundleProject(rewritten, { includeResourceNotes: false });
  const entries = { 'index.html': [strToU8(result.html), { level: 6 }] };
  for (const record of records) entries[record.archivePath] = [record.bytes, { level: 0 }];
  const notes = [...result.notes];
  if (remote.size) notes.push('Prosjektet bruker også eksterne ressurser som krever internett. Disse beholdes som lenker.');
  const source = files.js?.text || '';
  if (/(?:\.(?:src|href|poster)\s*=\s*|\b(?:fetch|new\s+(?:URL|Audio))\s*\(\s*)(?!\s*["'`])\S/.test(source)) notes.push('Prosjektet kan bygge filstier i JavaScript. Kontroller slike koblinger i den utpakkede siden før du leverer.');
  return { bytes: zipSync(entries), html: result.html, notes, paths: Object.keys(entries) };
}
