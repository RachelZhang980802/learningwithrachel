import {cachedTranslation, pageSentences, primeTranslations, sentenceAt, translateSentence} from './light-and-darkness-translation.js';

import sectionContents from './light-and-darkness-contents.js';

const total = 357;
const bodyStart = 16;
const bodyEnd = 356;
const translationEnd = 354;
const spreads = [];
for (let page = 1; page <= total; page += 2) {
  spreads.push(page < total ? [page, page + 1] : [page]);
}
const spread = document.querySelector('#spread');
const palette = document.querySelector('.palette');
const highlightButton = document.querySelector('#highlight');
const undoButton = document.querySelector('#undo-highlight');
const searchPanel = document.querySelector('#search-panel');
const searchQuery = document.querySelector('#search-query');
const searchResults = document.querySelector('#search-results');
const searchStatus = document.querySelector('#search-status');
const pagesButton = document.querySelector('#pages');
const pagesPanel = document.querySelector('#pages-panel');
const previousPage = document.querySelector('#previous-page');
const nextPage = document.querySelector('#next-page');
const printedPage = document.querySelector('#printed-page');
const status = document.querySelector('#reader-status');
const translationBox = document.querySelector('#sentence-translation');
const translationSource = document.querySelector('#translation-source');
const translationResult = document.querySelector('#translation-result');
const translationLines = new WeakMap();
const pageRequests = new Map();
const entityColors = {person: 'rose', place: 'blue', time: 'sand'};
const entityLabels = {person: '人名', place: '地名', time: '时间'};
const entityIndex = fetch('data/light-and-darkness/entity-highlights.json')
  .then(response => response.ok ? response.json() : {})
  .catch(() => ({}));
let translationRequest = 0;
let warmRequest = 0;
const openingTranslations = fetch('data/light-and-darkness/opening-translations.json')
  .then(response => response.ok ? response.json() : {})
  .then(primeTranslations)
  .catch(() => {});
let pressStart;
const pageHighlights = new Map();
let currentSpread = 0;
let savedSelection;
let searchIndex;
let searchRequest = 0;
function updateUndoButton() {
  undoButton.disabled = ![...pageHighlights.values()].some(page => page.latest());
}

function undoHighlight() {
  const latest = [...pageHighlights.values()].map(page => page.latest()).filter(Boolean)
    .sort((left, right) => right.time - left.time);
  if (!latest.length) return;
  const affected = latest[0].time ? latest.filter(mark => mark.time === latest[0].time) : [latest[0]];
  const results = affected.map(mark => mark.undo());
  updateUndoButton();
  status.textContent = results.every(Boolean) ? '已撤销最近一次高亮' : '已撤销高亮，浏览器未能保存';
}
const pageRange = document.querySelector('#page-range');
const template = document.querySelector('#leaf-template');

function pageLabel(page) {
  if (page >= bodyStart && page <= bodyEnd) return '原书第 ' + (page - bodyStart + 1) + ' 页';
  if (page >= 13 && page <= 15) return '目录第 ' + (page - 12) + ' 页';
  if (page >= 9 && page <= 12) return '前言第 ' + (page - 8) + ' 页';
  if (page >= 5 && page <= 8) return '序第 ' + (page - 4) + ' 页';
  if (page === 1) return '封面';
  if (page === 357) return '封底';
  return '卷首 · PDF 第 ' + page + ' 页';
}

function spreadIndex(page) {
  const clamped = Math.max(1, Math.min(total, page));
  return spreads.findIndex(pages => pages.includes(clamped));
}

function go(page) {
  location.hash = '/page/' + spreads[spreadIndex(page)][0];
  window.scrollTo(0, 0);
}

function filename(page) {
  return 'page-' + String(page).padStart(3, '0');
}

function readPage(page) {
  if (!pageRequests.has(page)) {
    const request = fetch('data/light-and-darkness/' + filename(page) + (page >= 13 && page <= 15 ? '.json?v=contents-1' : '.json')).then(response => {
      if (!response.ok) throw new Error('Page text unavailable');
      return response.json();
    }).catch(error => {
      pageRequests.delete(page);
      throw error;
    });
    pageRequests.set(page, request);
  }
  return pageRequests.get(page);
}

function closeTranslation() {
  translationRequest++;
  translationBox.hidden = true;
}

async function warmSpread(pages, request) {
  const bodyPages = pages.filter(page => page >= bodyStart && page <= translationEnd);
  if (!bodyPages.length || document.hidden) return;
  await openingTranslations;
  const groups = await Promise.all(bodyPages.map(async page => {
    const [data, previous, next] = await Promise.all([
      readPage(page), page > bodyStart ? readPage(page - 1).catch(() => null) : null,
      page < translationEnd ? readPage(page + 1).catch(() => null) : null
    ]);
    return pageSentences(data, previous, next);
  }));
  // Alternate between the two pages and keep only one background request in flight.
  const count = Math.max(...groups.map(group => group.length));
  for (let index = 0; index < count; index++) {
    for (const group of groups) {
      if (request !== warmRequest || document.hidden) return;
      const sentence = group[index];
      if (!sentence || cachedTranslation(sentence)) continue;
      await translateSentence(sentence);
    }
  }
}

function placeTranslation(x, y) {
  const edge = 10;
  const {offsetWidth: width, offsetHeight: height} = translationBox;
  translationBox.style.left = Math.max(edge, Math.min(x - width / 2, document.documentElement.clientWidth - width - edge)) + 'px';
  const top = y + height + 18 < window.innerHeight ? y + 14 : y - height - 14;
  translationBox.style.top = Math.max(edge, top) + 'px';
}

async function openTranslation(line, character, x, y) {
  const {data, blockIndex, lineIndex} = line;
  const page = data.pdfPage;
  const request = ++translationRequest;
  let sentence = sentenceAt(data, null, null, blockIndex, lineIndex, character);
  if (!sentence) return;
  translationSource.textContent = sentence;
  translationResult.textContent = '正在翻译…';
  translationBox.hidden = false;
  placeTranslation(x, y);
  const needsPrevious = sentence && /^[a-z]/.test(sentence) && page > bodyStart;
  const needsNext = sentence && !/[.!?][”’"'\])\s¹²³⁴⁵⁶⁷⁸⁹⁰]*$/u.test(sentence) && page < translationEnd;
  if (needsPrevious || needsNext) {
    const [previous, next] = await Promise.all([
      needsPrevious ? readPage(page - 1).catch(() => null) : null,
      needsNext ? readPage(page + 1).catch(() => null) : null
    ]);
    sentence = sentenceAt(data, previous, next, blockIndex, lineIndex, character);
  }
  if (request !== translationRequest || !sentence) return;
  translationSource.textContent = sentence;
  try {
    if (page <= 18) await openingTranslations;
    const translated = await translateSentence(sentence);
    if (request !== translationRequest) return;
    translationResult.textContent = translated;
  } catch {
    if (request !== translationRequest) return;
    translationResult.textContent = '本机翻译暂不可用，请再点一次原句重试。';
  }
  placeTranslation(x, y);
}

const pageLayouts = new WeakMap();
const pageResize = new ResizeObserver(entries => {
  for (const {target} of entries) pageLayouts.get(target)?.();
});

function loadHighlights(page) {
  try {
    const value = JSON.parse(localStorage.getItem('light-darkness:highlights:' + page));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function addBox(layer, className, box) {
  const [left, top, width, height] = box;
  const element = document.createElement('span');
  element.className = className;
  element.style.cssText = 'left:' + left + '%;top:' + top + '%;width:' + width + '%;height:' + height + '%';
  layer.append(element);
  return element;
}

async function showTranscript(leaf, page) {
  const scan = leaf.querySelector('.scan');
  const textLayer = leaf.querySelector('.page-text');
  const highlightLayer = leaf.querySelector('.highlights');
  const entityLayer = leaf.querySelector('.entity-highlights');

  try {
    const data = await readPage(page);
    if (!leaf.isConnected) return;
    const lines = [];
    for (const [blockIndex, block] of data.blocks.entries()) {
      for (const [lineIndex, line] of block.lines.entries()) {
        const contentsPage = sectionContents[page]?.[lines.length];
        const targetPage = line.targetPage || contentsPage;
        const element = document.createElement(targetPage ? 'a' : 'span');
        if (page === 15 && !targetPage && ['342', 'F iz'].includes(line.text.trim())) {
          element.setAttribute('role', 'button');
          element.tabIndex = 0;
          element.title = '后记 · 当前版本缺少原书第 342 页';
          element.setAttribute('aria-label', element.title);
          element.style.cursor = 'pointer';
          const explain = () => {
            const rect = element.getBoundingClientRect();
            translationRequest++;
            translationSource.textContent = '后记 · 原书第 342 页';
            translationResult.textContent = '当前版本缺少该页，暂时无法跳转。';
            translationBox.hidden = false;
            placeTranslation(rect.left, rect.bottom);
          };
          element.addEventListener('click', () => {
            if (window.getSelection()?.isCollapsed) explain();
          });
          element.addEventListener('keydown', event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            explain();
          });
        }
        if (targetPage) element.href = '#/page/' + targetPage;
        if (contentsPage) {
          element.title = '返回目录';
          element.setAttribute('aria-label', line.text + ' · 返回目录');
        }
        element.className = 'page-line';
        element.textContent = line.text;
        const [x, y, width, height] = line.box.map(value => value * 100);
        element.style.left = x + '%';
        element.style.top = y + '%';
        textLayer.append(element);
        if (page >= bodyStart && page <= translationEnd && sentenceAt(data, null, null, blockIndex, lineIndex, 0)) {
          translationLines.set(element, {data, blockIndex, lineIndex});
        }
        lines.push({element, width, height});
        if (line.review && !contentsPage) {
          const location = pageLabel(page) + ' · 左 ' + x.toFixed(1) + '%，上 ' + y.toFixed(1) + '%';
          element.title = '待核对 · ' + location;
        }
      }
    }

    const highlights = loadHighlights(page);
    let entities = [];

    function markRange(layer, frame, lineIndex, start, end, color) {
      const node = lines[lineIndex]?.element.firstChild;
      if (!node || start < 0 || end > node.length || end <= start) return null;
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, end);
      const rect = range.getBoundingClientRect();
      const mark = addBox(layer, 'highlight', [
        (rect.left - frame.left) / frame.width * 100,
        (rect.top - frame.top) / frame.height * 100,
        rect.width / frame.width * 100,
        rect.height / frame.height * 100,
      ]);
      mark.dataset.color = color;
      return mark;
    }

    function drawHighlights() {
      highlightLayer.replaceChildren();
      const frame = scan.getBoundingClientRect();
      if (!frame.width || !frame.height) return;
      for (const group of highlights) {
        const {parts, color} = Array.isArray(group) ? {parts: group, color: "original"} : group;
        for (const {lineIndex, start, end} of parts) {
          markRange(highlightLayer, frame, lineIndex, start, end, color);
        }
      }
    }

    function drawEntities() {
      entityLayer.replaceChildren();
      const frame = scan.getBoundingClientRect();
      if (!frame.width || !frame.height) return;
      for (const [lineIndex, start, end, kind] of entities) {
        if (!entityColors[kind]) continue;
        const mark = markRange(entityLayer, frame, lineIndex, start, end, entityColors[kind]);
        if (mark) mark.dataset.entity = kind;
      }
    }

    pageLayouts.set(scan, () => {
      const frame = scan.getBoundingClientRect();
      if (!frame.height) return;
      for (const {element, height} of lines) {
        element.style.fontSize = (frame.height * height / 100) + 'px';
      }
      const widths = lines.map(({element}) => element.offsetWidth);
      lines.forEach(({element, width}, index) => {
        const scale = frame.width * width / 100 / Math.max(1, widths[index]);
        element.style.transform = 'scaleX(' + scale + ')';
      });
      drawHighlights();
      drawEntities();
    });
    pageResize.observe(scan);
    pageLayouts.get(scan)();
    entityIndex.then(index => {
      if (!leaf.isConnected) return;
      entities = index[page] || [];
      for (const [lineIndex, start, end, kind] of entities) {
        const element = lines[lineIndex]?.element;
        if (!element || !entityLabels[kind]) continue;
        const label = entityLabels[kind] + ' · ' + element.textContent.slice(start, end);
        element.title = element.title ? element.title + ' / ' + label : label;
      }
      drawEntities();
    });

    function saveHighlights() {
      drawHighlights();
      try {
        localStorage.setItem('light-darkness:highlights:' + page, JSON.stringify(highlights));
        return true;
      } catch {
        return false;
      }
    }

    function applyHighlight(range, color, time) {
      const parts = range && !range.collapsed ? lines.flatMap(({element}, lineIndex) => {
        const node = element.firstChild;
        if (!node || !range.intersectsNode(node)) return [];
        const start = range.startContainer === node ? range.startOffset : 0;
        const end = range.endContainer === node ? range.endOffset : node.length;
        return end > start ? [{lineIndex, start, end}] : [];
      }) : [];
      if (!parts.length) return null;
      highlights.push({parts, color, time});
      return {saved: saveHighlights()};
    }
    pageHighlights.set(page, {
      applyHighlight,
      latest() {
        if (!highlights.length) return null;
        return {time: highlights.at(-1).time || 0, undo: () => {
          highlights.pop();
          return saveHighlights();
        }};
      }
    });
    updateUndoButton();
  } catch {
    status.textContent = '本页可选文字加载失败，可刷新重试。';
  } finally {
    textLayer.setAttribute('aria-busy', 'false');
  }
}

function render() {
  closeTranslation();
  const requested = Number(location.hash.match(/^#\/page\/(\d+)$/)?.[1] || bodyStart + 1);
  currentSpread = spreadIndex(requested);
  const pages = spreads[currentSpread];
  const request = ++warmRequest;
  setTimeout(() => {
    if (request === warmRequest) warmSpread(pages, request).catch(() => {});
  }, 650);
  savedSelection = null;
  pageHighlights.clear();
  updateUndoButton();
  pageResize.disconnect();
  spread.replaceChildren();
  for (const page of pages) {
    const leaf = template.content.firstElementChild.cloneNode(true);
    const label = pageLabel(page);
    leaf.setAttribute('aria-label', label);
    const image = leaf.querySelector('img');
    image.addEventListener('load', () => {
      if (image.naturalHeight) {
        leaf.style.setProperty('--page-ratio', image.naturalWidth / image.naturalHeight);
      }
    });
    image.src = 'assets/history/light-and-darkness/' + filename(page) + '.jpg';
    image.alt = label + '扫描图';
    spread.append(leaf);
    showTranscript(leaf, page);
  }
  if (pages.length === 1) {
    const blank = document.createElement('div');
    blank.className = 'leaf blank';
    blank.setAttribute('aria-hidden', 'true');
    spread.append(blank);
  }
  pageRange.textContent = pages.map(pageLabel).join(' / ') + ' · PDF ' + pages.join('–') + ' / ' + total;
  previousPage.disabled = currentSpread === 0;
  nextPage.disabled = currentSpread === spreads.length - 1;
  printedPage.value = requested >= bodyStart && requested <= bodyEnd ? requested - bodyStart + 1 : '';
}

function setPalette(open) {
  palette.classList.toggle('is-open', open);
  highlightButton.setAttribute('aria-expanded', String(open));
}

palette.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') setPalette(true);
});
palette.addEventListener('pointerleave', () => {
  if (!palette.contains(document.activeElement)) setPalette(false);
});
highlightButton.addEventListener('click', () => setPalette(true));
palette.addEventListener('focusout', event => {
  if (!palette.contains(event.relatedTarget) && !palette.matches(':hover')) setPalette(false);
});
palette.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    setPalette(false);
    highlightButton.focus();
  }
});
spread.addEventListener('pointerdown', event => {
  savedSelection = null;
  pressStart = event.isPrimary && event.button === 0 ? [event.clientX, event.clientY] : null;
  closeTranslation();
});
spread.addEventListener('pointercancel', () => { pressStart = null; });
spread.addEventListener('click', event => {
  const start = pressStart;
  pressStart = null;
  if (!start || event.detail !== 1 || palette.classList.contains('is-open') ||
      Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 5 ||
      !window.getSelection()?.isCollapsed) return;
  const element = event.target.closest('.page-line');
  if (element?.hasAttribute('href')) return;
  const line = translationLines.get(element);
  if (!line) return;
  const position = document.caretPositionFromPoint?.(event.clientX, event.clientY);
  const range = position ? null : document.caretRangeFromPoint?.(event.clientX, event.clientY);
  const node = position?.offsetNode ?? range?.startContainer;
  if (node !== element.firstChild) return;
  openTranslation(line, position?.offset ?? range.startOffset, event.clientX, event.clientY);
});
document.querySelector('#close-translation').addEventListener('click', closeTranslation);
window.addEventListener('scroll', closeTranslation, {passive: true});
window.addEventListener('resize', closeTranslation);
document.addEventListener('selectionchange', () => {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return;
  const range = selection.getRangeAt(0);
  if (range.intersectsNode(spread)) savedSelection = range.cloneRange();
});
document.querySelector('#highlight-colors').addEventListener('pointerdown', event => event.preventDefault());
document.querySelector('#highlight-colors').addEventListener('click', event => {
  const swatch = event.target.closest('button[data-color]');
  if (!swatch) return;
  const selection = window.getSelection();
  const range = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0) : savedSelection;
  const time = Date.now();
  const results = range ? [...pageHighlights.values()].map(page => page.applyHighlight(range, swatch.dataset.color, time)).filter(Boolean) : [];
  if (!results.length) {
    status.textContent = '请先在书页上拖选需要高亮的文字';
    return;
  }
  updateUndoButton();
  status.textContent = results.every(result => result.saved) ? '已保存高亮' : '已标记高亮，浏览器未能保存';
  savedSelection = null;
  selection?.removeAllRanges();
  setPalette(false);
  highlightButton.focus({preventScroll: true});
});
undoButton.addEventListener('click', () => {
  undoHighlight();
  highlightButton.focus({preventScroll: true});
});

function loadSearchIndex() {
  if (!searchIndex) {
    searchIndex = fetch('data/light-and-darkness/search-index.json').then(response => {
      if (!response.ok) throw new Error('无法加载检索索引');
      return response.json();
    }).catch(error => {
      searchIndex = null;
      throw error;
    });
  }
  return searchIndex;
}

document.querySelector('#search').addEventListener('click', () => setPalette(false));
document.querySelector('#search-form').addEventListener('submit', async event => {
  event.preventDefault();
  const request = ++searchRequest;
  const query = searchQuery.value.trim();
  if (!query) return;
  searchResults.replaceChildren();
  searchStatus.textContent = '正在检索…';
  try {
    const pages = await loadSearchIndex();
    if (request !== searchRequest) return;
    const needle = query.toLocaleLowerCase();
    const matches = document.createDocumentFragment();
    let count = 0;
    pages.forEach((blocks, index) => {
      const content = blocks.join(' ');
      const offset = content.toLocaleLowerCase().indexOf(needle);
      if (offset < 0) return;
      count++;
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      const label = document.createElement('strong');
      label.textContent = pageLabel(index + 1);
      const excerpt = document.createElement('span');
      excerpt.textContent = (offset > 55 ? '…' : '') + content.slice(Math.max(0, offset - 55), offset + query.length + 85) + (offset + query.length + 85 < content.length ? '…' : '');
      button.append(label, excerpt);
      button.onclick = () => {
        go(index + 1);
        searchPanel.hidePopover();
      };
      item.append(button);
      matches.append(item);
    });
    searchStatus.textContent = count ? '找到 ' + count + ' 页' : '未找到匹配内容';
    searchResults.append(matches);
  } catch {
    if (request === searchRequest) searchStatus.textContent = '检索暂不可用，请重试。';
  }
});

function turnSpread(direction) {
  const pages = spreads[currentSpread + direction];
  if (pages) go(pages[0]);
}

pagesButton.addEventListener('click', () => setPalette(false));
pagesPanel.addEventListener('toggle', () => {
  pagesButton.setAttribute('aria-expanded', String(pagesPanel.matches(':popover-open')));
});
previousPage.addEventListener('click', () => turnSpread(-1));
nextPage.addEventListener('click', () => turnSpread(1));
document.querySelector('#page-jump').addEventListener('submit', event => {
  event.preventDefault();
  go(printedPage.valueAsNumber + bodyStart - 1);
  pagesPanel.hidePopover();
});
document.addEventListener('keydown', event => {
  const searchOpen = searchPanel.matches(':popover-open');
  if (!searchOpen && !pagesPanel.contains(event.target) &&
      (event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === 'z' && !undoButton.disabled) {
    event.preventDefault();
    undoHighlight();
    return;
  }
  if (searchOpen || pagesPanel.contains(event.target) ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !(event.key === 'ArrowLeft' || event.key === 'ArrowRight') || !window.getSelection()?.isCollapsed) return;
  event.preventDefault();
  turnSpread(event.key === 'ArrowLeft' ? -1 : 1);
});
window.addEventListener('hashchange', render);
document.addEventListener('visibilitychange', () => {
  const request = ++warmRequest;
  if (!document.hidden) warmSpread(spreads[currentSpread], request).catch(() => {});
});
render();
