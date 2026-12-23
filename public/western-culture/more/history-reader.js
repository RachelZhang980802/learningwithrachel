import inPageContents from './in-page-contents.js?v=3';
import {featureLinks} from './holt-feature-links.js';
import {requestChineseTranslation} from './translation-helper.js';

const narrative = document.documentElement.dataset.readerCollection === 'narrative'
  ? await import('/narrative-course/books/narrative-reader-adapter.js?v=31')
  : null;
const query = new URLSearchParams(location.search);
const available = narrative?.books || ['holt', 'mcdougal', 'mythology'];
const book = available.includes(query.get('book')) ? query.get('book') : (narrative?.fallbackBook || 'holt');
const dataDirectory = narrative?.dataDirectory || 'data';
const get = id => document.getElementById(id);
const spread = get('spread');
const palette = document.querySelector('.palette');
const colors = new Set(['rose', 'sage', 'blue', 'sand', 'lilac']);
const storageKey = (narrative ? 'narrative-original-reader:' : 'western-original-reader:') + book;
const chunks = new Map();
const hitboxes = new Map();
const visible = new Map();
const verifiedSourceSentences = book === 'holt' ? {
  58: [
    {text:'History is the study of the past, and people who study history are called historians.',rects:[[54.5,9.9,37,3.7]]},
    {text:'Historians try to learn what life was like for people long ago in places around the world.',rects:[[54.5,13.7,37,3.8]]},
    {text:'To understand the people and places of the past, historians study clues and evidence.',rects:[[54.5,17.6,37,3.7]]},
    {text:'Some historians study the earliest humans.',rects:[[54.5,21.4,37,2.0]]},
    {text:'Early people hunted animals, gathered plants, and learned how to make stone tools.',rects:[[54.5,23.4,37,4.2]]},
    {text:'Eventually, people learned to grow food and raise animals for themselves.',rects:[[54.5,27.7,37,3.4]]},
    {text:'In the next two chapters, you will learn about the subject of history and about the world’s earliest peoples.',rects:[[54.5,31.2,37,4.5]]},
    {text:'In this scene, young Maria de Sautuola discovers prehistoric cave paintings in Altamira, Spain, in 1879.',rects:[[54.5,38.8,37,4.6]]},
    {text:'What do these paintings say about the life of early people?',rects:[[54.5,43.5,37,2.9]]}
  ]
} : {};
const segmenter = new Intl.Segmenter('en', {granularity: 'sentence'});
let manifest;
let order;
let pagePosition;
let marks = [];
let current = 0;
let renderVersion = 0;
let searchVersion = 0;
let translationVersion = 0;
let savedSelection;
let activeMatch;
let editingNote;
let noteDraft;
let pointerStart;
let statusTimer;

try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(stored)) marks = stored;
} catch {
  // Reading and new annotations still work when storage is disabled.
}

async function json(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load ' + url);
  return response.json();
}

function getChunk(page, cache = chunks, directory = dataDirectory, prefix = 'spread-') {
  const first = Math.floor((page - 1) / manifest.chunkSize) * manifest.chunkSize + 1;
  if (!cache.has(first)) {
    const url = directory + '/' + book + '/' + prefix + String(first).padStart(4, '0') + '.json';
    cache.set(first, json(url).catch(error => {
      cache.delete(first);
      throw error;
    }));
  }
  return cache.get(first);
}

function pageLabel(page) {
  const label = manifest.printed?.[String(page)];
  const source = manifest.sourceFormat === 'epub' ? 'EPUB ' : 'PDF ';
  return label ? 'Printed ' + label + ' · ' + source + page : source + page;
}

function spreadStart(page) {
  const position = pagePosition.get(page) ?? 0;
  return position - position % 2;
}

function go(page) {
  const hash = '#/page/' + order[spreadStart(page)];
  if (location.hash === hash) {
    drawMarks();
  } else {
    location.hash = hash;
  }
}

function notify(message) {
  clearTimeout(statusTimer);
  const status = get('reader-status');
  status.textContent = message;
  status.hidden = false;
  statusTimer = setTimeout(() => { status.hidden = true; }, 3800);
}

function saveMarks() {
  get('undo-highlight').disabled = !marks.some(mark => mark.type === 'highlight');
  drawMarks();
  try {
    localStorage.setItem(storageKey, JSON.stringify(marks));
  } catch {
    notify('The browser could not save this change.');
  }
}

function makeLeaf(page, fallbackSize) {
  const leaf = get('leaf-template').content.firstElementChild.cloneNode(true);
  const scan = leaf.querySelector('.scan');
  if (!page) {
    leaf.classList.add('blank');
    leaf.replaceChildren();
    leaf.setAttribute('aria-hidden', 'true');
    return {leaf, size: fallbackSize};
  }

  if (book === 'holt' && page.page >= 21 && page.page <= 29) {
    page = {...page, links: featureLinks(page.page)};
  }
  const label = pageLabel(page.page);
  const image = scan.querySelector('img');
  image.src = page.image || 'assets/history/' + book + '/page-' + String(page.page).padStart(3, '0') + '.jpg';
  image.alt = 'Original page · ' + label;
  image.draggable = false;
  leaf.setAttribute('aria-label', label);
  const layer = leaf.querySelector('.page-text');
  const lines = page.lines.map((line, index) => {
    const element = document.createElement('span');
    const [x, y, width, height] = line.box;
    element.className = 'page-line';
    element.dataset.line = index;
    const angle = line.angle || 0;
    element.style.left = (x + (angle > 45 ? width : 0)) * 100 + '%';
    element.style.top = (y + (angle < -45 || angle > 135 ? height : 0)) * 100 + '%';
    element.textContent = line.text;
    if (line.review) element.title = 'OCR review · ' + label + ' · ' + Math.round(x * 100) + '% from left, ' + Math.round(y * 100) + '% from top';
    const link = page.links?.find(([box]) => inBox(box, x + width / 2, y + height / 2));
    const targetPage = inPageContents[book]?.[page.page]?.[index] ?? link?.[1];
    if (targetPage) {
      element.classList.add('is-link');
      element.setAttribute('role', 'link');
      element.tabIndex = 0;
      element.dataset.targetPage = targetPage;
      element.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        go(targetPage);
      });
    }
    layer.append(element);
    return {...line, element};
  });
  narrative?.decoratePage(book, page.page, scan);
  const view = {leaf, scan, size: page.size, page, lines, overlay: scan.querySelector('.highlights')};
  visible.set(page.page, view);
  return view;
}

function layout() {
  const views = [...spread.children].map(leaf => [...visible.values()].find(view => view.leaf === leaf));
  const defaultSize = [...visible.values()][0]?.size;
  if (!defaultSize) return;
  const ratios = views.map(view => {
    const [width, height] = view?.size || defaultSize;
    return width / height;
  });
  const readerStyle = getComputedStyle(spread.parentElement);
  const availableHeight = document.documentElement.clientHeight
    - parseFloat(readerStyle.paddingTop) - parseFloat(readerStyle.paddingBottom);
  const height = Math.max(1, Math.min(availableHeight, spread.clientWidth / (ratios[0] + ratios[1])));
  [...spread.children].forEach((leaf, index) => {
    leaf.style.width = height * ratios[index] + 'px';
    leaf.style.height = height + 'px';
    if (views[index]) views[index].scan.style.height = height + 'px';
  });
  for (const view of visible.values()) {
    for (const {element, box, angle} of view.lines) {
      const vertical = Math.abs(angle || 0) > 45 && Math.abs(angle || 0) < 135;
      element.style.transform = '';
      element.style.fontSize = (vertical ? view.scan.clientWidth * box[2] : height * box[3]) + 'px';
    }
  }
  for (const view of visible.values()) {
    const scanWidth = view.scan.clientWidth;
    const widths = view.lines.map(({element}) => element.getBoundingClientRect().width);
    view.lines.forEach(({element, box, angle = 0}, index) => {
      const vertical = Math.abs(angle) > 45 && Math.abs(angle) < 135;
      const length = vertical ? height * box[3] : scanWidth * box[2];
      element.style.transform = 'rotate(' + angle + 'deg) scaleX(' + length / Math.max(1, widths[index]) + ')';
    });
  }
  drawMarks();
  narrative?.layoutAnswers();
}

function renderPart(view, part, type, color) {
  const node = view.lines[part.line]?.element.firstChild;
  if (!node || part.start < 0 || part.end > node.length || part.end <= part.start) return;
  const range = document.createRange();
  range.setStart(node, part.start);
  range.setEnd(node, part.end);
  const frame = view.scan.getBoundingClientRect();
  for (const rect of range.getClientRects()) {
    const paint = document.createElement('span');
    paint.className = 'highlight' + (type === 'highlight' ? '' : ' ' + type);
    if (colors.has(color)) paint.dataset.color = color;
    paint.style.left = rect.left - frame.left + 'px';
    paint.style.top = rect.top - frame.top + 'px';
    paint.style.width = rect.width + 'px';
    paint.style.height = rect.height + 'px';
    view.overlay.append(paint);
  }
}

function drawMarks() {
  for (const view of visible.values()) view.overlay.replaceChildren();
  const overlays = activeMatch ? [...marks, activeMatch] : marks;
  for (const mark of overlays) {
    for (const part of mark.parts) {
      const view = visible.get(part.page);
      if (view) renderPart(view, part, mark.type, mark.color);
    }
  }
}

function selectedParts() {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return null;
  const range = selection.getRangeAt(0);
  const parts = [];
  const text = [];
  for (const {page, lines} of visible.values()) {
    for (const [line, {element}] of lines.entries()) {
      const node = element.firstChild;
      if (!node || !range.intersectsNode(node)) continue;
      const start = range.startContainer === node ? range.startOffset : 0;
      const end = range.endContainer === node ? range.endOffset : node.length;
      if (end <= start) continue;
      parts.push({page: page.page, line, start, end});
      text.push(node.data.slice(start, end));
    }
  }
  return parts.length ? {parts, text: text.join('\n')} : null;
}

function clearSelection() {
  savedSelection = null;
  window.getSelection()?.removeAllRanges();
}

function openPalette(open) {
  palette.classList.toggle('is-open', open);
  get('highlight').setAttribute('aria-expanded', String(open));
}

function currentSelection() {
  const selection = selectedParts() || savedSelection;
  if (!selection) notify('Select some text on the page first.');
  return selection;
}

function editNote(mark, selection) {
  editingNote = mark;
  noteDraft = selection || mark;
  get('note-excerpt').textContent = noteDraft.text.length > 420 ? noteDraft.text.slice(0, 420) + '…' : noteDraft.text;
  get('note-text').value = mark?.note || '';
  get('delete-note').hidden = !mark;
  get('note-editor').showModal();
  get('note-text').focus();
}

function showNotes() {
  const list = get('notes-list');
  list.replaceChildren();
  const notes = marks.filter(mark => mark.type === 'note');
  for (const mark of notes) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const label = document.createElement('strong');
    const text = document.createElement('span');
    button.type = 'button';
    label.textContent = pageLabel(mark.parts[0].page);
    text.textContent = mark.note;
    button.append(label, text);
    button.addEventListener('click', () => {
      get('notes-panel').hidePopover();
      go(mark.parts[0].page);
      editNote(mark);
    });
    item.append(button);
    list.append(item);
  }
  if (!notes.length) {
    const item = document.createElement('li');
    item.textContent = 'No saved notes.';
    list.append(item);
  }
}

function closeTranslation() {
  translationVersion++;
  get('sentence-translation').hidden = true;
}

function inBox([left, top, width, height], x, y) {
  return x >= left && x <= left + width && y >= top && y <= top + height;
}

function searchable(page) {
  const parts = [];
  let text = '';
  page.lines.forEach((line, index) => {
    if (index) text += ' ';
    const from = text.length;
    text += line.text;
    parts.push({page: page.page, line: index, from, to: text.length});
  });
  return {text, parts};
}

async function translateAt(view, lineIndex, event, x, y) {
  if (manifest.translation === false) return;
  const request = ++translationVersion;
  let sentence;
  let storedTranslation;
  if (narrative) {
    const translation = await narrative.translationAt(book, view.page.page, x, y).catch(() => null);
    sentence = translation?.en;
    storedTranslation = translation?.zh;
  } else if (book !== 'mythology') {
    const page = view.page.page;
    let sentences = verifiedSourceSentences[page];
    if (!sentences) {
      const group = await getChunk(page, hitboxes, 'hitboxes', 'pages-').catch(() => []);
      sentences = group.find(item => item.page === page)?.sentences;
    }
    sentence = sentences?.find(entry => entry.rects.some(box => inBox(box.map(value => value / 100), x, y)))?.text;
  }
  if (request !== translationVersion) return;
  if (!sentence && lineIndex !== null) {
    const caret = document.caretPositionFromPoint?.(event.clientX, event.clientY) || document.caretRangeFromPoint?.(event.clientX, event.clientY);
    const line = view.lines[lineIndex];
    const offset = caret?.offsetNode === line.element.firstChild ? caret.offset : caret?.startContainer === line.element.firstChild ? caret.startOffset : 0;
    const {text, parts} = searchable(view.page);
    sentence = segmenter.segment(text).containing(parts[lineIndex].from + Math.min(offset, line.text.length - 1))?.segment.trim();
  }
  if (!sentence || sentence.length > 1600 || !/[A-Za-z]{2,}/.test(sentence)) return;
  if (narrative && !storedTranslation) {
    storedTranslation = await narrative.translationForText(book, sentence).catch(() => null);
    if (request !== translationVersion) return;
  }
  const popup = get('sentence-translation');
  get('translation-source').textContent = sentence;
  get('translation-result').textContent = storedTranslation || '正在翻译…';
  popup.hidden = false;
  const place = () => {
    popup.style.left = Math.max(10, Math.min(event.clientX - popup.offsetWidth / 2, innerWidth - popup.offsetWidth - 10)) + 'px';
    popup.style.top = Math.max(10, Math.min(event.clientY + 14, innerHeight - popup.offsetHeight - 10)) + 'px';
  };
  place();
  if (storedTranslation) return;
  try {
    const result = await requestChineseTranslation(sentence);
    if (request === translationVersion) get('translation-result').textContent = result;
  } catch {
    if (request === translationVersion) get('translation-result').textContent = '翻译暂不可用，请稍后重试。';
  }
  if (request === translationVersion) place();
}

async function render() {
  const version = ++renderVersion;
  const page = Number(location.hash.match(/^#\/page\/(\d+)/)?.[1]) || 1;
  current = spreadStart(Math.max(1, Math.min(page, manifest.totalPages)));
  const pageNumbers = order.slice(current, current + 2);
  const empty = document.createElement('p');
  empty.className = 'opening';
  empty.textContent = 'Opening book pages…';
  spread.replaceChildren(empty);
  spread.setAttribute('aria-busy', 'true');
  narrative?.closeAnswers();
  visible.clear();
  clearSelection();
  closeTranslation();
  get('previous-page').disabled = current === 0;
  get('next-page').disabled = current + 2 >= order.length;
  get('page-range').textContent = pageNumbers.filter(number => number !== null).map(pageLabel).join(' / ') + ' of ' + manifest.totalPages;
  get('printed-page').value = '';
  try {
    const pages = await Promise.all(pageNumbers.map(async number => {
      if (number === null) return null;
      const group = await getChunk(number);
      const data = group.find(item => item.page === number);
      if (!data) throw new Error('Missing page ' + number);
      return data;
    }));
    if (version !== renderVersion) return;
    const views = [makeLeaf(pages[0]), makeLeaf(pages[1], pages[0].size)];
    spread.replaceChildren(...views.map(view => view.leaf));
    layout();
  } catch {
    if (version === renderVersion) empty.textContent = 'These pages could not be loaded. Try refreshing or opening another page.';
  } finally {
    if (version === renderVersion) spread.setAttribute('aria-busy', 'false');
  }
  if (location.hash === '#/search') get('search-panel').showPopover();
}

async function search(event) {
  event.preventDefault();
  const needle = get('search-query').value.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!needle) return;
  const request = ++searchVersion;
  const output = get('search-results');
  const status = get('search-status');
  output.replaceChildren();
  status.textContent = 'Searching…';
  let count = 0;
  try {
    for (let first = 1; first <= manifest.totalPages; first += manifest.chunkSize) {
      const group = await getChunk(first);
      if (request !== searchVersion) return;
      for (const page of group) {
        const {text, parts} = searchable(page);
        const start = text.toLowerCase().indexOf(needle);
        if (start === -1) continue;
        count++;
        if (count > 80) continue;
        const end = start + needle.length;
        const found = parts.filter(part => part.from < end && part.to > start).map(part => ({
          page: part.page, line: part.line, start: Math.max(0, start - part.from), end: Math.min(part.to, end) - part.from,
        }));
        const item = document.createElement('li');
        const button = document.createElement('button');
        const label = document.createElement('strong');
        const excerpt = document.createElement('span');
        button.type = 'button';
        label.textContent = pageLabel(page.page);
        excerpt.textContent = (start > 55 ? '…' : '') + text.slice(Math.max(0, start - 55), end + 100);
        button.append(label, excerpt);
        button.addEventListener('click', () => {
          activeMatch = {type: 'search-match', parts: found};
          get('search-panel').hidePopover();
          go(page.page);
        });
        item.append(button);
        output.append(item);
      }
    }
    status.textContent = count ? count + ' matching pages' + (count > 80 ? ' · first 80 shown' : '') : 'No matches found.';
  } catch {
    if (request === searchVersion) status.textContent = 'Search could not finish. Try again.';
  }
}

get('previous-page').addEventListener('click', () => go(order[current - 2]));
get('next-page').addEventListener('click', () => go(order[current + 2]));
get('close-translation').addEventListener('click', closeTranslation);
get('page-jump').addEventListener('submit', event => {
  event.preventDefault();
  const value = get('printed-page').value.trim();
  const pdf = value.match(/^(?:pdf|epub)\s*(\d+)$/i);
  const printed = Object.entries(manifest.printed || {}).find(([, label]) => label.toLowerCase() === value.toLowerCase());
  const page = pdf ? Number(pdf[1]) : Number(printed?.[0] || (!Object.keys(manifest.printed || {}).length && /^\d+$/.test(value) ? value : 0));
  const error = get('jump-error');
  if (!page || page > manifest.totalPages) {
    error.textContent = manifest.sourceFormat === 'epub' ? 'Enter an EPUB page number.' :
      'Enter a printed page, or PDF followed by its page number.';
    return;
  }
  error.textContent = '';
  activeMatch = null;
  get('pages-panel').hidePopover();
  go(page);
});
get('search-form').addEventListener('submit', search);
get('highlight').addEventListener('click', () => openPalette(!palette.classList.contains('is-open')));
palette.querySelectorAll('[data-color]').forEach(button => button.addEventListener('click', () => {
  const selection = currentSelection();
  if (!selection) return;
  marks.push({...selection, type: 'highlight', color: button.dataset.color});
  clearSelection();
  openPalette(false);
  saveMarks();
}));
get('undo-highlight').addEventListener('click', () => {
  const index = marks.findLastIndex(mark => mark.type === 'highlight');
  if (index < 0) return;
  marks.splice(index, 1);
  saveMarks();
});
get('new-note').addEventListener('click', () => {
  const selection = currentSelection();
  if (!selection) return;
  openPalette(false);
  clearSelection();
  editNote(null, selection);
});
get('list-notes').addEventListener('click', () => {
  showNotes();
  openPalette(false);
});
get('cancel-note').addEventListener('click', () => get('note-editor').close());
get('delete-note').addEventListener('click', () => {
  marks = marks.filter(mark => mark !== editingNote);
  saveMarks();
  get('note-editor').close();
});
get('note-form').addEventListener('submit', event => {
  event.preventDefault();
  const note = get('note-text').value.trim();
  if (!note) return;
  if (editingNote) editingNote.note = note;
  else marks.push({...noteDraft, type: 'note', note});
  saveMarks();
  get('note-editor').close();
});
document.addEventListener('selectionchange', () => {
  const selection = selectedParts();
  if (selection) savedSelection = selection;
});
document.addEventListener('copy', event => {
  if (!spread.contains(window.getSelection()?.anchorNode)) return;
  const selection = selectedParts();
  if (!selection || !event.clipboardData) return;
  event.clipboardData.setData('text/plain', selection.text);
  event.preventDefault();
});
spread.addEventListener('pointerdown', event => {
  pointerStart = {x: event.clientX, y: event.clientY};
  savedSelection = null;
});
spread.addEventListener('click', event => {
  if (!window.getSelection()?.isCollapsed || (pointerStart && Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 4)) return;
  const scan = event.target.closest('.scan');
  const view = [...visible.values()].find(item => item.scan === scan);
  if (!view) return;
  const rect = scan.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  const line = event.target.closest('[data-line]');
  const link = view.page.links?.find(([box]) => inBox(box, x, y));
  // A scan can receive the click between glyphs or outside the scaled text span.
  const entries = inPageContents[book]?.[view.page.page];
  const hit = entries && view.lines.findIndex(({box}, index) =>
    entries[index] && inBox(box, x, y));
  const targetPage = link?.[1] || entries?.[hit] || Number(line?.dataset.targetPage);
  if (targetPage) {
    go(targetPage);
    return;
  }
  translateAt(view, line ? Number(line.dataset.line) : null, event, x, y);
});
document.addEventListener('pointerdown', event => {
  if (!palette.contains(event.target)) openPalette(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    openPalette(false);
    closeTranslation();
  }
  if (event.target.closest('input, textarea, dialog, [popover]') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !window.getSelection()?.isCollapsed) return;
  if (event.key === 'ArrowLeft' && !get('previous-page').disabled) get('previous-page').click();
  if (event.key === 'ArrowRight' && !get('next-page').disabled) get('next-page').click();
});
new ResizeObserver(layout).observe(spread);
window.addEventListener('hashchange', () => { if (manifest) render(); });

try {
  const [bookData] = await Promise.all([
    json(dataDirectory + '/' + book + '/reader.json'),
    narrative?.prepare(book).catch(() => notify('参考答案暂未载入，请刷新重试。')),
  ]);
  manifest = bookData;
  if (manifest.fitViewport) window.addEventListener('resize', layout);
  order = manifest.order || Array.from({length: manifest.totalPages}, (_, index) => index + 1);
  const blankAfter = order.indexOf(manifest.blankAfterPage);
  if (blankAfter >= 0) order.splice(blankAfter + 1, 0, null);
  pagePosition = new Map(order.flatMap((page, index) => page === null ? [] : [[page, index]]));
  document.title = [manifest.title, manifest.subtitle, '原书双页'].filter(Boolean).join(' · ');
  get('contents').href = '#/page/' + order[spreadStart(manifest.contents)];
  get('page-help').textContent = Object.keys(manifest.printed || {}).length
    ? 'Use a printed page number, or enter PDF 1–' + manifest.totalPages + '.'
    : 'This edition uses ' + (manifest.sourceFormat === 'epub' ? 'EPUB' : 'PDF') + ' pages 1–' + manifest.totalPages + '.';
  get('undo-highlight').disabled = !marks.some(mark => mark.type === 'highlight');
  await render();
} catch {
  spread.textContent = 'This book could not be opened. Please refresh to try again.';
  spread.setAttribute('aria-busy', 'false');
}
