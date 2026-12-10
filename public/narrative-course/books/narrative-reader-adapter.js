import {answersByPage} from './writing-1-answers.js';
import {answerPlacements} from './writing-1-answer-placements.js';

export const books = ['storybook', 'writing-1', 'good-writing', 'college-writing', 'descriptosaurus',
  'descriptosaurus-grammar', 'plot-twists', 'great-american-short-stories', 'dialogue-thesaurus',
  'strong-verb-thesaurus', 'writing-great-fiction', 'just-enough-grammar'];
export const fallbackBook = 'good-writing';
export const dataDirectory = '/narrative-course/books/library';

const translationRequests = new Map();
const extraAnswersByPage = new Map();
let epubTranslations;
const translationKey = value => value.normalize('NFKC')
  .replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const measure = document.createElement('canvas').getContext('2d');
let openAnswer;
let answerPopup;

function getJson(url) {
  return fetch(url).then(response => {
    if (!response.ok) throw new Error('Book translation unavailable.');
    return response.json();
  });
}

export async function prepare(book) {
  if (book !== 'writing-1') return;
  const items = await getJson(dataDirectory + '/writing-1/reference-answers-units-7-8.json');
  for (const item of items) {
    const answers = extraAnswersByPage.get(item.page) || [];
    answers.push(item);
    extraAnswersByPage.set(item.page, answers);
  }
}

function translationData(book) {
  if (!translationRequests.has(book)) {
    const url = book === 'writing-1' ? '/narrative-course/books/writing-1-translations.json' :
      book === 'storybook' ? dataDirectory + '/storybook/translations.json' :
        dataDirectory + '/' + book + '/book.json';
    translationRequests.set(book, getJson(url).catch(error => {
      translationRequests.delete(book);
      throw error;
    }));
  }
  return translationRequests.get(book);
}

export async function translationAt(book, page, x, y) {
  const data = await translationData(book);
  const units = Array.isArray(data) ? data[page - 1]?.units : data.pages?.[page - 1]?.units;
  const unit = units?.find(item => item.boxes.some(([left, top, width, height]) =>
    x >= left && x <= left + width && y >= top && y <= top + height));
  return unit?.en ? unit : data.sentences?.[unit?.id];
}

export async function translationForText(book, sentence) {
  if (book !== 'good-writing') return null;
  const data = await translationData(book);
  epubTranslations ??= new Map(Object.values(data.sentences).filter(item => item.zh)
    .map(item => [translationKey(item.en), item.zh]));
  return epubTranslations.get(translationKey(sentence)) || null;
}

export function closeAnswers(restoreFocus = false) {
  if (!openAnswer) return;
  const {flag, layer} = openAnswer;
  flag.setAttribute('aria-expanded', 'false');
  layer.querySelectorAll('.fixed-answer-line').forEach(line => line.remove());
  if (answerPopup?.matches(':popover-open')) answerPopup.hidePopover();
  openAnswer = null;
  if (restoreFocus && flag.isConnected) flag.focus();
}

function positionPopup(flag) {
  const anchor = flag.getBoundingClientRect();
  const width = answerPopup.offsetWidth;
  const height = answerPopup.offsetHeight;
  const edge = 8;
  const left = Math.max(edge, Math.min(innerWidth - width - edge, anchor.right + edge));
  const top = Math.max(edge, Math.min(innerHeight - height - edge, anchor.top));
  answerPopup.style.left = left + 'px';
  answerPopup.style.top = top + 'px';
}

function showPopup({item, flag}) {
  if (!answerPopup) {
    answerPopup = document.createElement('aside');
    answerPopup.id = 'reader-reference-answer';
    answerPopup.className = 'reference-answer-popup';
    answerPopup.popover = 'manual';
    answerPopup.setAttribute('aria-labelledby', 'reader-reference-label');
    const header = document.createElement('div');
    header.className = 'search-header';
    const label = document.createElement('strong');
    label.id = 'reader-reference-label';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', '关闭参考答案');
    close.addEventListener('click', () => closeAnswers(true));
    const content = document.createElement('p');
    const original = document.createElement('a');
    original.target = '_blank';
    original.rel = 'noopener';
    original.className = 'reference-answer-source';
    original.textContent = '查看参考答案原件';
    header.append(label, close);
    answerPopup.append(header, content, original);
    document.body.append(answerPopup);
  }
  answerPopup.querySelector('strong').textContent = item.label;
  answerPopup.querySelector('p').textContent = item.answer;
  const original = answerPopup.querySelector('.reference-answer-source');
  original.hidden = !item.source;
  if (item.source) original.href = item.source;
  if (!answerPopup.matches(':popover-open')) answerPopup.showPopover();
  positionPopup(flag);
}

export function layoutAnswers() {
  if (!openAnswer) return;
  const {item, layer, flag} = openAnswer;
  const rows = answerPlacements[item.id]?.rows ?? [];
  layer.querySelectorAll('.fixed-answer-line').forEach(line => line.remove());
  const single = rows.length === 1 && !item.answer.includes('\n');
  const pageWidth = layer.clientWidth;

  if (single) {
    const [left, baseline, width] = rows[0];
    const idealSize = Math.max(8, Math.min(19, pageWidth * .023));
    measure.font = '600 ' + idealSize + 'px Georgia, serif';
    const measured = measure.measureText(item.answer).width;
    const size = Math.min(idealSize, idealSize * pageWidth * width / 100 / Math.max(1, measured));
    if (size >= 8) {
      if (answerPopup?.matches(':popover-open')) answerPopup.hidePopover();
      const text = document.createElement('span');
      text.className = 'fixed-answer-line';
      text.id = 'reader-inline-answer';
      text.textContent = item.answer;
      text.style.left = left + '%';
      text.style.top = baseline + '%';
      text.style.fontSize = size + 'px';
      layer.append(text);
      flag.setAttribute('aria-controls', text.id);
      return;
    }
  }
  showPopup(openAnswer);
  flag.setAttribute('aria-controls', answerPopup.id);
}

export function decoratePage(book, page, scan) {
  if (book !== 'writing-1') return;
  const answers = [...(answersByPage.get(page) || []), ...(extraAnswersByPage.get(page) || [])];
  if (!answers.length) return;
  const layer = document.createElement('div');
  layer.className = 'fixed-answer-layer';
  for (const item of answers) {
    const flag = document.createElement('button');
    flag.type = 'button';
    flag.className = 'fixed-answer-flag';
    flag.dataset.answer = item.id;
    flag.title = item.label;
    flag.setAttribute('aria-label', '参考答案 · ' + item.label);
    flag.setAttribute('aria-expanded', 'false');
    flag.style.left = item.flag[0] + '%';
    flag.style.top = item.flag[1] + '%';
    flag.addEventListener('click', event => {
      event.stopPropagation();
      const wasOpen = openAnswer?.flag === flag;
      closeAnswers();
      if (wasOpen) return;
      openAnswer = {flag, item, layer};
      flag.setAttribute('aria-expanded', 'true');
      layoutAnswers();
    });
    layer.append(flag);
  }
  scan.append(layer);
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && openAnswer) closeAnswers(true);
});
document.addEventListener('pointerdown', event => {
  if (openAnswer && !event.target.closest('.fixed-answer-layer, .reference-answer-popup')) closeAnswers();
});
