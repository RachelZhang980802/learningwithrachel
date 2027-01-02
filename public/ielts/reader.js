const params=new URLSearchParams(location.search);
const book = document.body.dataset.book || params.get('book') || 'cambridge-5';
const number=Number(book.replace('cambridge-',''))||5;
const totals={4:178,5:177,6:177,7:181,8:173,9:165,10:166,11:145,12:138,13:143,14:143,15:147,16:144,17:144,18:147,19:145,20:145,21:146};
const max=totals[number]||177;
const base=`/ielts/books/${book}/pages/page-`;
let current = Number(params.get('page')) || 1;
const $ = selector => document.querySelector(selector);
const page = n => base + String(n).padStart(3, '0') + '.jpg';
const narrow = matchMedia('(max-width: 760px)');
const popover = $('#answer-popover');
const byPage = new Map();
let active = null;

function position(element, box) {
  const [x, y, width, height] = box.map(value => value * 100 + '%');
  Object.assign(element.style, {left: x, top: y, width, height});
}

function closeAnswer() {
  if (active) {
    for (const button of active.buttons) {
      button.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
      button.replaceChildren();
    }
    active.layer.querySelectorAll('.choice-mark').forEach(mark => mark.remove());
    active = null;
  }
  popover.hidden = true;
}

function writeBlank(button, part) {
  // Fit the short answer to the actual printed line. Keep every accepted form in the card.
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const text = document.createElementNS(svg.namespaceURI, 'text');
  const [,, width, height] = part.box;
  const ratio = button.closest('.surface').style.getPropertyValue('--ratio');
  const length = width * ratio / height * 26;
  svg.setAttribute('viewBox', '0 0 ' + length + ' 26');
  svg.classList.add('inline-answer');
  text.setAttribute('x', length / 2);
  text.setAttribute('y', '21');
  text.setAttribute('text-anchor', 'middle');
  text.style.font = 'bold 21px Arial, sans-serif';
  text.textContent = part.answer.replace(/\([^()]*\/[^()]*\)/g, s => s.replaceAll('/', '∕')).split('/')[0].replaceAll('∕', '/');
  svg.append(text);
  button.append(svg);
  const required = text.getComputedTextLength();
  if (required > length - 4) {
    text.setAttribute('textLength', length - 4);
    text.setAttribute('lengthAdjust', 'spacingAndGlyphs');
  }
}

function showAnswer(target) {
  ieltsWords.close();
  const same = active === target;
  closeAnswer();
  if (same) return;
  active = target;
  const {item, layer, parts, buttons} = target;
  buttons.forEach((button, i) => {
    button.classList.add('is-open');
    button.setAttribute('aria-expanded', 'true');
    if (item.kind === 'blank') writeBlank(button, parts[i]);
    else if (!item.choices && /^(TRUE|FALSE|NOT GIVEN|YES|NO|[A-Z]|[ivx]+)$/.test(item.answer)) {
      const badge = document.createElement('span');
      badge.className = 'margin-answer';
      badge.textContent = item.answer === 'NOT GIVEN' ? 'NG' : item.answer;
      button.append(badge);
      const room = button.getBoundingClientRect().left - layer.getBoundingClientRect().left - 2;
      if (badge.offsetWidth > room && /^[A-Z]+$/.test(badge.textContent) && item.answer !== 'NOT GIVEN') {
        badge.textContent = item.answer[0];
      }
    }
  });
  for (const box of item.choices || []) {
    const mark = document.createElement('span');
    mark.className = 'choice-mark';
    position(mark, box);
    layer.append(mark);
  }
  $('#answer-label').textContent = item.number + (item.count || item.either ? ' · Any order' : '');
  $('#answer-text').textContent = item.either || item.answer;
  popover.classList.toggle('above', buttons[0].getBoundingClientRect().top > innerHeight / 2);
  popover.hidden = false;
}

function decorate(surface, pdfPage) {
  const layer = document.createElement('div');
  layer.className = 'answer-layer';
  for (const item of byPage.get(pdfPage) || []) {
    const parts = item.parts || [item];
    const target = {layer, item, parts, buttons: []};
    for (const part of parts) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'answer-hotspot ' + item.kind;
      if (item.kind === 'number' && part.box[2] > 0.06) button.classList.add('group-heading');
      position(button, part.box);
      button.title = item.number;
      button.setAttribute('aria-label', item.number + ', show answer');
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => showAnswer(target));
      target.buttons.push(button);
      layer.append(button);
    }
  }
  surface.append(layer);
}

function loadPage(side, pdfPage) {
  const shell = $('#' + side + '-page');
  shell.hidden = pdfPage > max;
  shell.replaceChildren();
  if (shell.hidden) return;
  // A late load after a page turn can only update its detached surface.
  const surface = document.createElement('div');
  surface.className = 'surface';
  surface.hidden = true;
  const img = new Image();
  img.id = side;
  img.alt = 'Cambridge IELTS ' + number + ' original PDF page ' + pdfPage;
  img.onload = () => {
    if (!surface.isConnected) return;
    surface.style.setProperty('--ratio', img.naturalWidth / img.naturalHeight);
    decorate(surface, pdfPage);
    ieltsWords.attach(surface, number, pdfPage);
    surface.hidden = false;
  };
  img.onerror = () => { if (surface.isConnected) shell.textContent = 'Could not load page ' + pdfPage };
  surface.append(img);
  shell.append(surface);
  img.src = page(pdfPage);
}

function render() {
  ieltsWords.close();
  closeAnswer();
  current = Math.max(1, Math.min(max, Math.round(Number(current) || 1)));
  document.title = 'Cambridge IELTS ' + number + ' · ' + current;
  loadPage('left', current);
  loadPage('right', current + 1);
  $('#page').value = current;
  $('#page').max = max;
  $('#prev').disabled = current === 1;
  $('#next').disabled = current + (narrow.matches ? 0 : 1) >= max;
}
function move(direction) {
  current += direction * (narrow.matches ? 1 : 2);
  render();
}
$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#go').onclick = () => { current = Number($('#page').value); render() };
$('#page').onkeydown = event => { if (event.key === 'Enter') $('#go').click() };
$('#content').onclick = () => { current = 1; render() };
$('#answer-close').onclick = closeAnswer;
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeAnswer();
  if (event.target.tagName === 'INPUT') return;
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
});
narrow.addEventListener('change', render);
async function start() {
  ieltsWords.load(number);
  try {
    const response = await fetch('/ielts/books/' + book + '/answers.json', {cache: 'no-store'});
    if (!response.ok) throw new Error(response.status);
    const {answers} = await response.json();
    for (const item of answers) {
      if (!byPage.has(item.pdfPage)) byPage.set(item.pdfPage, []);
      byPage.get(item.pdfPage).push(item);
    }
  } catch (error) {
    console.warn('Answer data unavailable', error);
  }
  render();
}
start();
