import { el, setPageTitle } from './dom.js';
import { bundleProject, groupFiles } from './file-bundle.js';
import { assetSourcePath, buildProjectArchive, projectDownloadName } from './project-archive.js';

const kinds = [
  { id: 'html', title: 'HTML', accept: '.html,.htm', description: 'Påkrevd. Nettsiden som CSS og JavaScript legges inn i.' },
  { id: 'css', title: 'CSS', accept: '.css', description: 'Valgfri. Legg til hvis prosjektet har en egen CSS-fil.' },
  { id: 'js', title: 'JavaScript', accept: '.js,.mjs', description: 'Valgfri. Legg til hvis prosjektet har en egen JavaScript-fil.' },
];

const sizeText = bytes => new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 1 }).format(bytes / 1024) + ' kB';

export function renderFileMerger(main, { focus = true } = {}) {
  const selected = { html: null, css: null, js: null };
  const versions = { html: 0, css: 0, js: 0 };
  const pending = { html: false, css: false, js: false };
  const assets = new Map();
  const descriptions = {}, removeButtons = {}, inputs = {};
  let disposed = false, objectUrl = null, outputSize = 0, archiveMode = false;

  const heading = el('h1', { tabindex: '-1' }, 'Samle filer');
  const status = el('p', { class: 'merge-status', role: 'status' }, 'Velg HTML-filen for å komme i gang.');
  const error = el('p', { class: 'merge-error', role: 'alert', hidden: true });
  const name = el('input', { id: 'merge-name', type: 'text', value: 'innlevering.html', autocomplete: 'off', spellcheck: 'false' });
  const nameCaption = el('span', {}, 'Navn på HTML-filen');
  const assetList = el('ul', { class: 'merge-asset-list', hidden: true });
  const assetStatus = el('p', { class: 'merge-asset-status' }, 'Ingen vedlegg valgt. Du får én samlet HTML-fil.');
  const build = el('button', { type: 'button', class: 'primary', disabled: true, onclick: merge }, 'Slå sammen filene');
  const outputTitle = el('h2', { tabindex: '-1' }, 'Filen er klar');
  const download = el('a', { class: 'button primary' }, 'Last ned HTML-filen');
  const outputInfo = el('p', { class: 'merge-output-info' });
  const notes = el('div', { class: 'merge-notes' });
  const output = el('section', { class: 'merge-output', hidden: true, 'aria-label': 'Samlet innlevering' }, outputTitle, outputInfo, download, notes);

  function clearOutput() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    download.removeAttribute('href');
    output.hidden = true;
    notes.replaceChildren();
  }

  function showError(message) {
    error.textContent = message;
    error.hidden = false;
  }

  function update() {
    const attachments = [...assets.values()];
    const reading = Object.values(pending).some(Boolean) || attachments.some(asset => asset.loading);
    for (const kind of kinds) {
      const file = selected[kind.id];
      descriptions[kind.id].textContent = pending[kind.id] ? 'Leser filen …' : file ? `${file.name} · ${sizeText(file.size)}` : 'Ingen fil valgt.';
      removeButtons[kind.id].disabled = !file && !pending[kind.id];
    }
    const hasUnreadAsset = attachments.some(asset => !asset.bytes);
    build.disabled = !selected.html || reading || hasUnreadAsset;
    const count = Object.values(selected).filter(Boolean).length + assets.size;
    if (archiveMode !== (assets.size > 0)) {
      archiveMode = assets.size > 0;
      name.value = projectDownloadName(name.value, archiveMode);
    }
    nameCaption.textContent = archiveMode ? 'Navn på ZIP-filen' : 'Navn på HTML-filen';
    assetList.hidden = !assets.size;
    assetStatus.textContent = assets.size ? `${assets.size} vedlegg er valgt. Nedlastingen blir en ZIP-fil med index.html og assets-mappe.` : 'Ingen vedlegg valgt. Du får én samlet HTML-fil.';
    if (reading) {
      status.textContent = 'Leser filene …';
    } else if (!selected.html) {
      status.textContent = count ? 'Legg til en HTML-fil for å kunne slå sammen filene.' : 'Velg HTML-filen for å komme i gang.';
    } else if (hasUnreadAsset) {
      status.textContent = 'Et vedlegg kunne ikke leses. Velg det på nytt eller fjern det.';
    } else {
      status.textContent = `${count} ${count === 1 ? 'fil er valgt' : 'filer er valgt'}. Du kan nå slå sammen filene.`;
    }
  }

  async function choose(fileList, expectedKind) {
    if (!fileList.length) return;
    let grouped;
    try {
      grouped = groupFiles(fileList, expectedKind);
      for (const file of grouped.assets || []) assetSourcePath(file);
    }
    catch (cause) { showError(cause.message); return; }
    clearOutput();
    error.hidden = true;
    const codeReads = Object.entries(grouped).filter(([kind]) => kind !== 'assets').map(async ([kind, file]) => {
      const version = ++versions[kind];
      pending[kind] = true;
      update();
      try {
        const text = await file.text();
        if (!disposed && versions[kind] === version) selected[kind] = { name: file.name, path: file.webkitRelativePath || file.name, size: file.size, text };
      } catch {
        if (!disposed && versions[kind] === version) showError(`Kunne ikke lese «${file.name}». Prøv å velge filen på nytt.`);
      } finally {
        if (!disposed && versions[kind] === version) { pending[kind] = false; update(); }
      }
    });
    await Promise.all([...codeReads, ...(grouped.assets || []).map(readAsset)]);
  }

  async function readAsset(file) {
    const path = assetSourcePath(file);
    const description = el('span', {}, `${path} · Leser filen …`);
    const record = { name: file.name, path, bytes: null, loading: true, element: null };
    const remove = el('button', { type: 'button', class: 'quiet', 'aria-label': `Fjern vedlegg ${path}`, onclick: () => {
      assets.delete(path);
      record.element.remove();
      clearOutput();
      error.hidden = true;
      update();
      assetInput.focus();
    } }, 'Fjern');
    record.element = el('li', {}, description, remove);
    const previous = assets.get(path);
    if (previous) previous.element.replaceWith(record.element);
    else assetList.append(record.element);
    assets.set(path, record);
    update();
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!disposed && assets.get(path) === record) {
        record.bytes = bytes;
        description.textContent = `${path} · ${sizeText(bytes.length)}`;
      }
    } catch {
      if (!disposed && assets.get(path) === record) {
        description.textContent = `${path} · Kunne ikke lese filen.`;
        showError(`Kunne ikke lese «${path}». Velg vedlegget på nytt.`);
      }
    } finally {
      if (!disposed && assets.get(path) === record) { record.loading = false; update(); }
    }
  }

  function remove(kind) {
    versions[kind] = versions[kind] + 1;
    pending[kind] = false;
    selected[kind] = null;
    inputs[kind].value = '';
    clearOutput();
    error.hidden = true;
    update();
  }

  function bindDrop(zone, kind) {
    zone.addEventListener('dragover', event => {
      event.preventDefault();
      zone.classList.add('is-dragging');
    });
    zone.addEventListener('dragleave', event => {
      if (!event.relatedTarget || !zone.contains(event.relatedTarget)) zone.classList.remove('is-dragging');
    });
    zone.addEventListener('drop', event => {
      event.preventDefault();
      event.stopPropagation();
      zone.classList.remove('is-dragging');
      choose(Array.from(event.dataTransfer.files), kind);
    });
  }

  const slots = kinds.map(kind => {
    const inputId = `merge-${kind.id}`;
    const descriptionId = `${inputId}-description`;
    const selectionId = `${inputId}-selected`;
    const input = inputs[kind.id] = el('input', {
      id: inputId, type: 'file', class: 'sr-only merge-file-input', accept: kind.accept,
      'aria-describedby': `${descriptionId} ${selectionId}`,
      onchange: () => { const files = Array.from(input.files); input.value = ''; choose(files, kind.id); },
    });
    descriptions[kind.id] = el('p', { id: selectionId, class: 'merge-selected' }, 'Ingen fil valgt.');
    removeButtons[kind.id] = el('button', { type: 'button', class: 'quiet', disabled: true, onclick: () => remove(kind.id), 'aria-label': `Fjern ${kind.title}-fil` }, 'Fjern fil');
    const slot = el('section', { class: 'merge-slot', 'aria-labelledby': `${inputId}-title` },
      el('h2', { id: `${inputId}-title` }, kind.title), el('p', { id: descriptionId, class: 'merge-description' }, kind.description),
      input, el('label', { for: inputId, class: 'button' }, `Velg ${kind.title}-fil`),
      descriptions[kind.id], removeButtons[kind.id]);
    bindDrop(slot, kind.id);
    return slot;
  });

  const bulk = el('input', {
    id: 'merge-bulk', type: 'file', class: 'sr-only merge-file-input', multiple: true,
    'aria-describedby': 'merge-bulk-help',
    onchange: () => { const files = Array.from(bulk.files); bulk.value = ''; choose(files); },
  });
  const bulkZone = el('section', { class: 'merge-bulk', 'aria-labelledby': 'merge-bulk-title' },
    el('div', {}, el('h2', { id: 'merge-bulk-title' }, 'Velg filene samlet'), el('p', { id: 'merge-bulk-help' }, 'Velg HTML-filen, eventuell CSS og JavaScript, og vedleggene prosjektet bruker. Du kan også slippe filene her.')),
    el('div', { class: 'merge-picker' }, bulk, el('label', { for: 'merge-bulk', class: 'button primary' }, 'Velg filer samlet')));
  bindDrop(bulkZone);

  const assetInput = el('input', { id: 'merge-assets', type: 'file', multiple: true, class: 'sr-only merge-file-input', 'aria-describedby': 'merge-assets-help',
    onchange: () => { const files = Array.from(assetInput.files); assetInput.value = ''; choose(files, 'assets'); } });
  const assetFolder = el('input', { id: 'merge-assets-folder', type: 'file', multiple: true, webkitdirectory: '', class: 'sr-only merge-file-input', 'aria-describedby': 'merge-assets-help',
    onchange: () => { const files = Array.from(assetFolder.files); assetFolder.value = ''; choose(files, 'assets'); } });
  const assetZone = el('section', { class: 'merge-assets', 'aria-labelledby': 'merge-assets-title' },
    el('h2', { id: 'merge-assets-title' }, 'Bilder og andre vedlegg'),
    el('p', { id: 'merge-assets-help' }, 'Valgfritt. Ta med bilder, fonter, lyd, PDF-er og datafiler som siden bruker. Velg en mappe hvis du vil bevare mappestier eller har flere vedlegg med samme filnavn.'),
    el('div', { class: 'merge-asset-pickers' },
      el('div', {}, assetInput, el('label', { class: 'button', for: 'merge-assets' }, 'Velg vedlegg')),
      el('div', {}, assetFolder, el('label', { class: 'button', for: 'merge-assets-folder' }, 'Velg vedleggsmappe'))),
    assetStatus, assetList);
  bindDrop(assetZone, 'assets');

  function updateDownloadName() {
    if (!objectUrl) return;
    const filename = projectDownloadName(name.value, archiveMode);
    download.setAttribute('download', filename);
    outputInfo.textContent = `${filename} · ${sizeText(outputSize)}`;
  }
  name.addEventListener('input', updateDownloadName);

  function merge() {
    clearOutput();
    error.hidden = true;
    try {
      const result = archiveMode ? buildProjectArchive(selected, [...assets.values()]) : bundleProject(selected);
      const blob = new Blob([archiveMode ? result.bytes : result.html], { type: archiveMode ? 'application/zip' : 'text/html;charset=utf-8' });
      objectUrl = URL.createObjectURL(blob);
      outputSize = blob.size;
      download.href = objectUrl;
      download.textContent = archiveMode ? 'Last ned ZIP-filen' : 'Last ned HTML-filen';
      outputTitle.textContent = archiveMode ? 'ZIP-filen er klar' : 'Filen er klar';
      updateDownloadName();
      notes.replaceChildren(...result.notes.map(text => el('p', {}, text)));
      output.hidden = false;
      status.textContent = archiveMode ? 'Prosjektet er pakket. Last ned ZIP-filen, pakk den ut og åpne index.html for å kontrollere resultatet.' : 'Filene er slått sammen. Last ned HTML-filen og åpne den for å kontrollere resultatet.';
      outputTitle.focus();
    } catch (cause) { showError(cause.message); }
  }

  const reset = el('button', { type: 'button', onclick: () => {
    assets.clear();
    assetList.replaceChildren();
    assetInput.value = '';
    assetFolder.value = '';
    for (const kind of kinds) remove(kind.id);
    bulk.value = '';
    name.value = 'innlevering.html';
    status.textContent = 'Alle filer er fjernet. Velg nye filer for å starte på nytt.';
  } }, 'Fjern alle filer');

  main.replaceChildren(el('div', { class: 'merge-page' },
    el('header', { class: 'merge-intro' }, el('p', { class: 'eyebrow' }, 'Verktøy'), heading,
      el('p', { class: 'lesson-intro' }, 'Denne siden samler HTML, CSS og JavaScript til én enkelt HTML-fil som du kan levere.'),
      el('p', { class: 'merge-explanation' }, 'Bruker prosjektet bilder, fonter eller andre filer, kan du ta dem med også. Da får du i stedet en ZIP-fil med index.html og en mappe som heter assets. Stiene til filene i koden rettes automatisk, så alt virker når du pakker ut ZIP-filen.'),
      el('p', { class: 'merge-local-note' }, 'HTML er påkrevd. CSS og JavaScript er valgfrie. Alt behandles lokalt i nettleseren.')),
    bulkZone, el('div', { class: 'merge-slots' }, slots), assetZone, status, error,
    el('section', { class: 'merge-actions', 'aria-label': 'Slå sammen og last ned' },
      el('label', { for: 'merge-name', class: 'merge-name-label' }, nameCaption, name),
      el('div', { class: 'merge-buttons' }, build, reset)),
    output,
    el('p', { class: 'merge-help' }, 'Kontroller resultatet før du leverer: Åpne HTML-filen i nettleseren. Har du fått en ZIP-fil, pakk den ut og åpne index.html.')));
  setPageTitle('Samle filer');
  if (focus) heading.focus();
  return () => { disposed = true; clearOutput(); };
}
