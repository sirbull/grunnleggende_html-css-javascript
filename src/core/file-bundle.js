import { parse, serialize, defaultTreeAdapter as tree } from 'parse5';

const htmlNamespace = 'http://www.w3.org/1999/xhtml';
const labels = { html: 'HTML', css: 'CSS', js: 'JavaScript' };

export function fileKind(name) {
  if (/\.html?$/i.test(name)) return 'html';
  if (/\.css$/i.test(name)) return 'css';
  if (/\.m?js$/i.test(name)) return 'js';
  return null;
}

export function groupFiles(files, expectedKind) {
  const grouped = {};
  const assets = [];
  const paths = new Set();
  for (const file of files) {
    const kind = fileKind(file.name);
    if (expectedKind === 'assets') {
      if (kind) throw new Error('Velg HTML, CSS og JavaScript i kodeboksene. Denne boksen er for bilder og andre vedlegg.');
    } else if (expectedKind && kind !== expectedKind) {
      throw new Error(`Velg en ${labels[expectedKind]}-fil i denne boksen.`);
    }
    if (!kind) {
      const path = file.webkitRelativePath || file.path || file.name;
      if (paths.has(path)) throw new Error(`To vedlegg heter «${path}». Velg vedleggsmappen for å bevare mappene, eller gi filene ulike navn.`);
      paths.add(path);
      assets.push(file);
      continue;
    }
    if (expectedKind && kind !== expectedKind) throw new Error(`Velg en ${labels[expectedKind]}-fil i denne boksen.`);
    if (grouped[kind]) throw new Error(`Velg bare én ${labels[kind]}-fil om gangen.`);
    grouped[kind] = file;
  }
  if (assets.length) grouped.assets = assets;
  return grouped;
}

export function downloadName(value) {
  const name = value.trim().replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-');
  if (!name) return 'innlevering.html';
  return /\.html?$/i.test(name) ? name : name + '.html';
}

function elements(root, predicate) {
  const found = [];
  function visit(node) {
    if (node.tagName && predicate(node)) found.push(node);
    // Template contents stay dormant, just as in the original document.
    for (const child of node.childNodes || []) visit(child);
  }
  visit(root);
  return found;
}

const attribute = (node, name) => node.attrs.find(attr => attr.name === name)?.value;
const hasAttribute = (node, name) => node.attrs.some(attr => attr.name === name);
const isLocal = url => url && !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url.trim());
const needsResource = url => url && !/^(?:data:|#)/i.test(url.trim());
function basename(url) {
  const path = url.split(/[?#]/)[0].replace(/\\/g, '/');
  try { return decodeURIComponent(path).split('/').at(-1).toLowerCase(); }
  catch { return path.split('/').at(-1).toLowerCase(); }
}

function createElement(tag, attributes = {}, text) {
  const node = tree.createElement(tag, htmlNamespace, Object.entries(attributes).map(([name, value]) => ({ name, value })));
  if (text !== undefined) tree.insertText(node, text);
  return node;
}

function replaceNode(original, replacement) {
  tree.insertBefore(original.parentNode, replacement, original);
  tree.detachNode(original);
}

function targetsFor(nodes, file, attributeName, kind) {
  const local = nodes.filter(node => isLocal(attribute(node, attributeName)));
  if (!file) {
    if (local.length) throw new Error(`HTML-filen viser til «${attribute(local[0], attributeName)}». Velg ${labels[kind]}-filen også.`);
    return [];
  }
  const matches = local.filter(node => basename(attribute(node, attributeName)) === file.name.toLowerCase());
  // A single reference is unambiguous, even if the uploaded file has been renamed.
  const targets = matches.length ? matches : local.length === 1 ? local : [];
  const unresolved = local.filter(node => !targets.includes(node));
  if (unresolved.length) throw new Error(`HTML-filen viser til flere ${labels[kind]}-filer. Verktøyet samler én ${labels[kind]}-fil. Fjern ekstra koblinger eller samle dem først.`);
  return targets;
}

function styleElement(file, original) {
  const attributes = Object.fromEntries((original?.attrs || []).map(attr => [attr.name, attr.value]));
  for (const name of ['rel', 'href', 'integrity', 'crossorigin', 'referrerpolicy', 'fetchpriority']) delete attributes[name];
  // Raw-text end tags must not terminate the generated element. A data URL preserves the code exactly.
  if (/<\/style/i.test(file.text)) {
    return createElement('link', { ...attributes, rel: 'stylesheet', href: 'data:text/css;charset=utf-8,' + encodeURIComponent(file.text) });
  }
  return createElement('style', attributes, '\n' + file.text + '\n');
}

function scriptElement(file, original) {
  const attributes = Object.fromEntries((original?.attrs || []).map(attr => [attr.name, attr.value]));
  for (const name of ['src', 'integrity', 'crossorigin', 'referrerpolicy', 'fetchpriority', 'attributionsrc']) delete attributes[name];
  if (!original && /\.mjs$/i.test(file.name)) attributes.type = 'module';
  if (/<\/script|<!--/i.test(file.text) || hasAttribute(original || { attrs: [] }, 'async')) {
    attributes.src = 'data:text/javascript;charset=utf-8,' + encodeURIComponent(file.text);
    return createElement('script', attributes);
  }
  delete attributes.defer;
  return createElement('script', attributes, '\n' + file.text + '\n');
}

export function bundleProject(files, { includeResourceNotes = true } = {}) {
  if (!files.html?.text.trim()) throw new Error('Velg en HTML-fil som inneholder kode.');
  // Parse as data, never as a live page: no uploaded scripts run and no resources are fetched.
  const document = parse(files.html.text);
  const head = elements(document, node => node.tagName === 'head')[0];
  const body = elements(document, node => node.tagName === 'body')[0];
  const styleLinks = elements(document, node => node.tagName === 'link' && (attribute(node, 'rel') || '').toLowerCase().split(/\s+/).includes('stylesheet') && hasAttribute(node, 'href'));
  const scripts = elements(document, node => node.tagName === 'script' && hasAttribute(node, 'src'));
  const styleTargets = targetsFor(styleLinks, files.css, 'href', 'css');
  const scriptTargets = targetsFor(scripts, files.js, 'src', 'js');

  if (files.css) {
    if (styleTargets.length) {
      for (const original of styleTargets) replaceNode(original, styleElement(files.css, original));
    } else {
      tree.appendChild(head, styleElement(files.css));
    }
  }

  if (files.js) {
    if (scriptTargets.length) {
      for (const original of scriptTargets) {
        const script = scriptElement(files.js, original);
        const deferredClassic = hasAttribute(original, 'defer') && attribute(original, 'type') !== 'module' && !hasAttribute(original, 'async');
        if (deferredClassic && !hasAttribute(script, 'src')) {
          // Inline classic scripts ignore defer, so run these after the body has been read.
          tree.detachNode(original);
          tree.appendChild(body, script);
        } else {
          replaceNode(original, script);
        }
      }
    } else {
      tree.appendChild(body, scriptElement(files.js));
    }
  }

  for (const node of elements(document, node => node.tagName === 'meta' && (hasAttribute(node, 'charset') || (attribute(node, 'http-equiv') || '').toLowerCase() === 'content-type'))) tree.detachNode(node);
  const charset = createElement('meta', { charset: 'utf-8' });
  if (head.childNodes.length) tree.insertBefore(head, charset, head.childNodes[0]);
  else tree.appendChild(head, charset);
  if (!document.childNodes.some(node => node.nodeName === '#documentType')) {
    tree.setDocumentType(document, 'html', '', '');
    const doctype = document.childNodes.at(-1);
    tree.detachNode(doctype);
    tree.insertBefore(document, doctype, document.childNodes[0]);
  }

  const notes = [];
  const otherResources = elements(document, node =>
    (node.tagName === 'script' && hasAttribute(node, 'src') && !attribute(node, 'src').startsWith('data:')) ||
    (node.tagName === 'link' && hasAttribute(node, 'href') && !attribute(node, 'href').startsWith('data:')) ||
    (['img', 'iframe', 'audio', 'video', 'source', 'object'].includes(node.tagName) && ['src', 'srcset', 'data', 'poster'].some(name => needsResource(attribute(node, name))))
  );
  const cssResources = /@import\b/i.test(files.css?.text || '') || [...(files.css?.text || '').matchAll(/url\s*\(\s*['"]?([^)'"]+)/gi)].some(match => needsResource(match[1]));
  if (includeResourceNotes && (otherResources.length || cssResources || /\bimport\s*(?:\(|[\w{*])/.test(files.js?.text || ''))) {
    notes.push('Prosjektet viser til andre ressurser. Bilder, fonter, andre kodefiler og eksterne lenker pakkes ikke inn og kan fortsatt være nødvendige.');
  }
  if (elements(document, node => node.tagName === 'meta' && (attribute(node, 'http-equiv') || '').toLowerCase() === 'content-security-policy').length) {
    notes.push('HTML-filen har en Content Security Policy som kan blokkere innebygd CSS eller JavaScript. Kontroller den nedlastede filen.');
  }
  return { html: serialize(document), notes };
}
