import MarkdownIt from 'markdown-it';
const markdown = new MarkdownIt({ html: false, linkify: false, typographer: false });
export const renderMarkdown = source => markdown.render(source);

export function parseSteps(source) {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const steps = []; let current = null; let fence = null;
  for (const line of lines) {
    const codeFence = line.match(/^\s*(`{3,}|~{3,})/);
    if (codeFence) {
      if (!fence) fence = codeFence[1][0];
      else if (codeFence[1][0] === fence) fence = null;
    }
    if (!fence && line.startsWith(':::step ')) {
      if (current) throw new Error('Et lesesteg mangler avsluttende :::.');
      let metadata;
      try { metadata = JSON.parse(line.slice(8)); } catch { throw new Error('Ugyldige JSON-metadata i lesesteg.'); }
      if (!/^[a-z0-9-]+$/.test(metadata.id || '')) throw new Error('Lesesteg trenger en gyldig id.');
      if (steps.some(s => s.id === metadata.id)) throw new Error(`Duplisert steg: ${metadata.id}`);
      current = { ...metadata, lines: [] };
    } else if (!fence && line.trim() === ':::') {
      if (!current) throw new Error('Avslutning uten lesesteg.');
      const { lines: body, ...meta } = current;
      steps.push({ ...meta, markdown: body.join('\n').trim() }); current = null;
    } else if (current) current.lines.push(line);
    else if (line.trim()) throw new Error('Artikkeltekst må ligge i et lesesteg.');
  }
  if (current) throw new Error('Siste lesesteg mangler avsluttende :::.');
  if (!steps.length) throw new Error('Leksjonen har ingen lesesteg.');
  return steps;
}

// Eksempeldirektivet blir en plassholder i Markdown-teksten. Leksjonsvisningen bytter den ut
// med en veksler mellom kode og resultat, slik at eksempelet står der teksten omtaler det.
export const EXAMPLE_TOKEN = /^@@example:(html|css|js)@@$/;
export const markExamples = source => source.replace(/^:::example (html|css|js)$/gm, '@@example:$1@@');

// Et steg kan vise sin egen versjon av eksempelet, for eksempel koden med feilen teksten omtaler.
// En kodeblokk merket «js example» flyttes fra teksten til kodepanelet og erstatter bare den filen,
// bare i dette steget. Resultatfanen kjører den samme koden, så teksten og panelet viser det samme.
const STEP_CODE = /^(`{3,})(html|css|js) (example|append)(?: ([a-z][a-z0-9-]*))?\n([\s\S]*?)\n\1[ \t]*$/gm;
export function stepCode(source) {
  const files = {}, additions = {}, targets = {};
  const markdown = source.replace(STEP_CODE, (_, fence, language, mode, target, code) => {
    if (language in files || language in additions) throw new Error(`Flere kodeblokker for ${language} i samme steg.`);
    if (target && (language !== 'html' || mode !== 'append')) throw new Error('Et innsettingspunkt kan bare brukes med html append.');
    (mode === 'append' ? additions : files)[language] = `${code}\n`;
    if (target) targets[language] = target;
    return `:::example ${language}`;
  });
  return { markdown, files, additions, targets };
}

// Arbeidssteg viser bare den nye delen, mens resultatet kjører hele prosjektet så langt.
export function resolveStepCode(source, previous) {
  const { markdown, files: replacements, additions, targets } = stepCode(source);
  const files = { ...previous, ...replacements };
  for (const [language, code] of Object.entries(additions)) {
    if (language === 'html') {
      const marker = `<!-- next ${targets.html || 'section'} -->`;
      if (files.html.split(marker).length !== 2) throw new Error(`HTML-tillegg trenger én ${marker} i dokumentet.`);
      const position = files.html.indexOf(marker);
      const prefix = files.html.slice(files.html.lastIndexOf('\n', position) + 1, position);
      const indent = /^[ \t]*$/.test(prefix) ? prefix : '';
      files.html = files.html.replace(marker, () => code.replace(/\n/g, '\n' + indent) + marker);
    } else {
      files[language] = files[language].trimEnd() ? `${files[language].trimEnd()}\n\n${code}` : code;
    }
  }
  return { markdown, files, displayFiles: { ...replacements, ...additions }, additions };
}

export async function getFile(path, signal, json = false) {
  const url = new URL(path, document.baseURI);
  const base = new URL('.', document.baseURI);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) throw new Error('Innholdsfilen må ligge i prosjektmappen.');
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Kunne ikke hente ${path} (${response.status}).`);
  return json ? response.json() : response.text();
}
export async function getExample(path, signal) {
  const values = await Promise.all(['index.html', 'style.css', 'script.js'].map(file => getFile(`${path}/${file}`, signal)));
  return Object.fromEntries(['html', 'css', 'js'].map((key, i) => [key, values[i]]));
}
