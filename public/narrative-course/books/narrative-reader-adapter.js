import {answersByPage} from './writing-1-answers.js';
import {answerPlacements} from './writing-1-answer-placements.js';

export const books = ['storybook', 'writing-1', 'good-writing', 'english-grammar-in-use', 'english-grammar-in-use-supplementary-exercises', 'college-writing', 'descriptosaurus',
  'descriptosaurus-grammar', 'plot-twists', 'great-american-short-stories', 'dialogue-thesaurus',
  'strong-verb-thesaurus', 'writing-great-fiction', 'just-enough-grammar'];
export const fallbackBook = 'good-writing';
export const dataDirectory = '/narrative-course/books/library';

const translationRequests = new Map();
const extraAnswersByPage = new Map();
const collegeAnswersByPage = new Map();
const supplementaryBook = 'english-grammar-in-use-supplementary-exercises';
const grammarBooks = new Set(['english-grammar-in-use', supplementaryBook]);
let collegeOverlay;
let grammarAnswers = {};
let epubTranslations;
const translationKey = value => value.normalize('NFKC')
  .replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const measure = document.createElement('canvas').getContext('2d');
let openAnswer;
let answerPopup;
let hintPopup;
let hintHideTimer;

function getJson(url) {
  return fetch(url).then(response => {
    if (!response.ok) throw new Error('Book translation unavailable.');
    return response.json();
  });
}

export async function prepare(book) {
  if (grammarBooks.has(book)) {
    grammarAnswers = await getJson(dataDirectory + '/' + book + '/exercise-answers.json');
    return;
  }
  if (book === 'college-writing') {
    collegeOverlay = await import('./college-writing-overlay.js?v=4');
    const items = await getJson(dataDirectory + '/college-writing/college-writing-answers.json?v=15');
    collegeAnswersByPage.clear();
    for (const item of items) {
      const answers = collegeAnswersByPage.get(item.libraryPage) || [];
      answers.push(item);
      collegeAnswersByPage.set(item.libraryPage, answers);
    }
    return;
  }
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

function showHintPopup(item, flag) {
  clearTimeout(hintHideTimer);
  if (!hintPopup) {
    hintPopup = document.createElement('aside');
    hintPopup.className = 'teacher-hint-popup';
    hintPopup.setAttribute('role', 'tooltip');
    document.getElementById('reader').after(hintPopup);
  }
  hintPopup.textContent = item.hint || '';
  hintPopup.hidden = false;
  const rect = flag.getBoundingClientRect();
  const width = hintPopup.offsetWidth;
  const left = Math.max(8, Math.min(innerWidth - width - 8, rect.right + 10));
  hintPopup.style.left = left + 'px';
  hintPopup.style.top = Math.max(8, Math.min(innerHeight - hintPopup.offsetHeight - 8, rect.top)) + 'px';
}
function hideHintPopup() {
  clearTimeout(hintHideTimer);
  hintHideTimer = setTimeout(() => { if (hintPopup) hintPopup.hidden = true; }, 120);
}

export function closeAnswers(restoreFocus = false) {
  if (!openAnswer) return;
  const {flag, layer, item} = openAnswer;
  if (item.work && openAnswer.book === 'college-writing') document.getElementById('solution-' + item.id)?.remove();
  flag.setAttribute('aria-expanded', 'false');
  if (openAnswer.book === 'college-writing') flag.removeAttribute('aria-controls');
  layer.querySelectorAll('.fixed-answer-line').forEach(line => line.remove());
  layer.querySelectorAll('.fixed-answer-annotation').forEach(annotation => annotation.remove());
  hideAnswerDetails();
  openAnswer = null;
  if (restoreFocus && flag.isConnected) flag.focus();
}

function hideAnswerDetails() {
  if (answerPopup?.matches(':popover-open')) answerPopup.hidePopover();
  if (answerPopup) answerPopup.hidden = true;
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

function showPopup({item, flag, book}) {
  if (!answerPopup) {
    answerPopup = document.createElement('aside');
    answerPopup.id = 'reader-reference-answer';
    answerPopup.className = 'reference-answer-popup';
    answerPopup.hidden = true;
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
    // A displayed answer is a temporary teaching overlay. Clicking its text
    // closes it so the teacher can return to the original blank line without
    // needing to find the small marker underneath the overlay.
    answerPopup.addEventListener('click', event => {
      if (event.target.closest('button, a')) return;
      closeAnswers();
    });
    document.getElementById('reader').after(answerPopup);
  }
  answerPopup.querySelector('strong').textContent = item.label;
  answerPopup.querySelector('p').textContent = item.answer;
  const original = answerPopup.querySelector('.reference-answer-source');
  const source = item.keyPage
    ? 'reader.html?book=' + encodeURIComponent(book) + '&reader=3#/page/' + item.keyPage
    : item.source;
  original.hidden = !source;
  if (source) original.href = source;
  const wasHidden = answerPopup.hidden;
  answerPopup.hidden = false;
  if (item.box) {
    answerPopup.removeAttribute('popover');
    answerPopup.classList.add('reference-answer-below');
    if (wasHidden) answerPopup.scrollIntoView({block: 'nearest'});
  } else {
    answerPopup.popover = 'manual';
    answerPopup.classList.remove('reference-answer-below');
    if (!answerPopup.matches(':popover-open')) answerPopup.showPopover();
    positionPopup(flag);
  }
}

export function layoutAnswers() {
  if (!openAnswer) return;
  const {item, layer, flag, book} = openAnswer;
  if (book === 'college-writing' && item.work && document.getElementById('solution-' + item.id)) return;
  const supplementaryBlank = book === supplementaryBook && item.box && !item.check;
  const rows = item.box
    ? [[item.box[0] * 100, (item.box[1] + item.box[3] * (supplementaryBlank ? .80 : .85)) * 100, item.box[2] * 100]]
    : answerPlacements[item.id]?.rows ?? [];
  layer.querySelectorAll('.fixed-answer-line').forEach(line => line.remove());
  layer.querySelectorAll('.fixed-answer-annotation').forEach(annotation => annotation.remove());
  if (book === 'college-writing') {
    collegeOverlay.drawCollegeAnswer(openAnswer);
    return;
  }
  if (item.annotationImage && item.annotationBox) {
    const annotation = document.createElement('img');
    annotation.className = 'fixed-answer-annotation';
    annotation.src = item.annotationImage;
    annotation.alt = '教师版答案标注';
    const [left, top, width, height] = item.annotationBox;
    Object.assign(annotation.style, {
      left: left * 100 + '%',
      top: top * 100 + '%',
      width: width * 100 + '%',
      height: height * 100 + '%',
    });
    layer.append(annotation);
    hideAnswerDetails();
    flag.setAttribute('aria-controls', 'reader-teacher-annotation');
    annotation.id = 'reader-teacher-annotation';
    return;
  }
  const choiceBoxes = item.choices || (item.choice ? [item.choice] : []);
  if (choiceBoxes.length) {
    choiceBoxes.forEach((box, index) => {
      const [x, y, width, height] = box;
      const mark = document.createElement('span');
      mark.className = 'fixed-answer-line fixed-answer-choice-mark';
      mark.id = 'reader-inline-answer-' + index;
      mark.setAttribute('aria-label', item.answer);
      Object.assign(mark.style, {
        left: x * 100 + '%', top: y * 100 + '%',
        width: width * 100 + '%', height: height * 100 + '%',
      });
      layer.append(mark);
      if (index === 0) flag.setAttribute('aria-controls', mark.id);
    });
    return;
  }
  if (item.answerRows?.length && item.answerLines?.length) {
    const ids = [];
    const verticalGaps = item.answerRows.slice(1).map((row, index) => row[1] - item.answerRows[index][1]).filter(gap => gap > 0);
    const minimumVerticalGap = verticalGaps.length ? Math.min(...verticalGaps) * layer.clientHeight : 0;
    const idealSize = minimumVerticalGap ? Math.min(8, Math.max(6.5, minimumVerticalGap * .5)) : 6;
    item.answerRows.forEach((row, index) => {
      const [left, top, width, height] = row;
      const text = document.createElement('span');
      text.className = 'fixed-answer-line fixed-answer-centered';
      text.id = 'reader-inline-answer-' + index;
      text.textContent = item.answerLines[index] || '';
      measure.font = '600 ' + idealSize + 'px Georgia, serif';
      const measured = measure.measureText(text.textContent).width;
      const availableWidth = layer.clientWidth * width;
      const scaleX = Math.min(1, availableWidth / Math.max(1, measured));
      Object.assign(text.style, {
        left: left * 100 + '%',
        top: (top + height * .92) * 100 + '%',
        fontSize: idealSize + 'px',
        transform: 'translateY(-100%) scaleX(' + scaleX + ')',
        transformOrigin: 'left bottom',
        whiteSpace: 'nowrap',
        width: 'max-content',
        height: 'auto',
        lineHeight: '1',
        padding: '0 .08em',
        borderRadius: '2px',
        background: '#fff',
        zIndex: '3',
      });
      layer.append(text);
      ids.push(text.id);
    });
    hideAnswerDetails();
    flag.setAttribute('aria-controls', ids.join(' '));
    return;
  }
  const inlineBlank = item.box && !item.check;
  const single = inlineBlank || (!item.check && rows.length === 1 && !item.answer.includes('\n'));
  const pageWidth = layer.clientWidth;

  if (single) {
    const [left, baseline, width] = rows[0];
    const idealSize = item.box
      ? Math.min(supplementaryBlank ? 11 : 14, layer.clientHeight * item.box[3] * (supplementaryBlank ? .64 : .84)) :
      Math.max(8, Math.min(19, pageWidth * .023));
    measure.font = '600 ' + idealSize + 'px Georgia, serif';
    const answer = inlineBlank ? item.answer.replace(/\s+/g, ' ').trim() : item.answer;
    const measured = measure.measureText(answer).width;
    const availableWidth = pageWidth * width / 100 - (supplementaryBlank ? 2 : .5);
    const size = Math.min(idealSize, idealSize * Math.max(1, availableWidth) / Math.max(1, measured));
    // Keep short answers on the original answer line. Longer teacher answers
    // stay readable in the anchored answer card instead of being compressed
    // into unreadably small type.
    if (size >= 8) {
      hideAnswerDetails();
      const text = document.createElement('span');
      text.className = 'fixed-answer-line';
      text.id = 'reader-inline-answer';
      text.textContent = answer;
      text.style.left = left + '%';
      text.style.top = baseline + '%';
      text.style.fontSize = size + 'px';
      if (item.box) {
        text.classList.add('fixed-answer-centered');
        text.style.width = width + '%';
      }
      layer.append(text);
      flag.setAttribute('aria-controls', text.id);
      return;
    }
  }
  showPopup(openAnswer);
  flag.setAttribute('aria-controls', answerPopup.id);
}

export function decoratePage(book, page, scan) {
  document.body.dataset.readerBook = book;
  const answers = grammarBooks.has(book) ? grammarAnswers[page] || [] :
    book === 'writing-1' ? [...(answersByPage.get(page) || []), ...(extraAnswersByPage.get(page) || [])] :
    book === 'college-writing' ? collegeAnswersByPage.get(page) || [] : [];
  if (!answers.length) return;
  const layer = document.createElement('div');
  layer.className = 'fixed-answer-layer';
  if (book === supplementaryBook) layer.classList.add('supplementary-answer-layer');
  for (const item of answers) {
    const flag = document.createElement('button');
    flag.type = 'button';
    flag.className = 'fixed-answer-flag';
    flag.dataset.answer = item.id;
    flag.title = item.label;
    flag.setAttribute('aria-label', '参考答案 · ' + item.label);
    flag.setAttribute('aria-expanded', 'false');
    flag.addEventListener('pointerdown', event => event.stopPropagation());
    if (item.answerRows?.length) flag.classList.add('fixed-answer-multiline');
    if (item.marker) {
      flag.classList.add('fixed-answer-label');
      flag.textContent = item.marker;
    }
    if (book === 'college-writing') {
      if (item.options) collegeOverlay.addInventory(layer, item, closeAnswers);
      collegeOverlay.collegeFlag(flag, item);
    } else if (item.box) {
      const [x, y, width, height] = item.choice || item.box;
      flag.classList.add('fixed-answer-blank');
      if (item.choice) flag.classList.add('fixed-answer-choice');
      if (item.check) {
        flag.classList.add('fixed-answer-check');
        flag.textContent = '?';
      }
      flag.style.left = x * 100 + '%';
      flag.style.top = y * 100 + '%';
      flag.style.width = width * 100 + '%';
      flag.style.height = height * 100 + '%';
    } else {
      flag.style.left = item.flag[0] + '%';
      flag.style.top = item.flag[1] + '%';
    }
    flag.addEventListener('click', event => {
      event.stopPropagation();
      const wasOpen = openAnswer?.flag === flag;
      closeAnswers();
      if (wasOpen) return;
      openAnswer = {flag, item, layer, book};
      flag.setAttribute('aria-expanded', 'true');
      layoutAnswers();
    });
    if (book !== 'college-writing' || !item.tipOnly) layer.append(flag);
    if (item.hint) {
      const hint = document.createElement('button');
      hint.type = 'button';
      hint.className = 'teacher-hint-flag';
      hint.textContent = '💡';
      hint.setAttribute('aria-label', '教师提醒');
      hint.style.left = (item.flag[0] + 4.2) + '%';
      hint.style.top = item.flag[1] + '%';
      hint.addEventListener('pointerenter', () => showHintPopup(item, hint));
      hint.addEventListener('pointerleave', hideHintPopup);
      hint.addEventListener('focus', () => showHintPopup(item, hint));
      hint.addEventListener('blur', hideHintPopup);
      layer.append(hint);
    }
  }
  scan.append(layer);
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && openAnswer) closeAnswers(true);
});
document.addEventListener('pointerdown', event => {
  if (openAnswer && !event.target.closest('.fixed-answer-layer, .reference-answer-popup, .college-work')) closeAnswers();
});
