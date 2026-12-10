const shelf = document.querySelector('.folded-shelf');
const scene = shelf.querySelector('.shelf-scene');
const stage = shelf.querySelector('.shelf-stage');
const titles = shelf.querySelector('.shelf-titles');
const catalog = document.querySelector('[data-shelf-catalog]');
const filters = [...document.querySelectorAll('[data-filter]')];
const books = [...catalog.querySelectorAll('.book-card')].map(card => ({
  title: card.dataset.title || card.querySelector('strong').textContent,
  category: card.dataset.category,
  image: card.querySelector('img').src,
  href: card.href,
  coverOnly: card.hasAttribute('data-preview')
}));

const standardSlots = 8;
let visibleSlots = standardSlots;
const initialStep = Number(shelf.dataset.start || 0);
const selectionSlot = Number(shelf.dataset.selectionSlot || 0);
let collection = books;
let faces = [];
let rows = [];
let position = 0;
let target = 0;
let selected = null;
let drawnTitle = null;
let frame;
let drag;
let dragged = false;

function bookAt(step) {
  return collection[bookIndex(step)];
}

function bookIndex(step) {
  const count = collection.length;
  return ((step % count) + count) % count;
}

function createFace(index, slots, offset) {
  const element = document.createElement('div');
  const strip = document.createElement('div');
  element.className = 'shelf-face';
  strip.className = 'shelf-strip';
  element.append(strip);
  element.style.width = slots * 350 + 'px';
  const rises = index % 2 === 0;
  element.style.setProperty('--shade', rises ? '.087' : '.015');

  // Map the 700 × 850 artwork to the four corners of the approved fold.
  const topX = -9 + index * 313;
  const topY = rises ? 499 : 186;
  const baseX = -6 + index * 312;
  const baseY = rises ? 997 : 685;
  const ratio = 313 / 312;
  const matrix = [
    313 / 700, (rises ? -313 : 313) / 700, 0, 0,
    (baseX * ratio - topX) / 850, (baseY * ratio - topY) / 850, 0, (ratio - 1) / 850,
    0, 0, 1, 0, topX, topY, 0, 1
  ];
  element.style.transform = 'translateX(' + offset + 'px) matrix3d(' + matrix.join(',') + ')';
  const cells = Array.from({length: slots + 1}, () => {
    const link = document.createElement('a');
    const image = new Image();
    link.className = 'shelf-cover';
    link.draggable = image.draggable = false;
    link.target = '_blank';
    link.rel = 'noopener';
    image.alt = '';
    link.append(image);
    strip.append(link);
    return link;
  });
  stage.append(element);
  return {element, strip, slots, cells};
}

function updateTitles() {
  const first = Math.round(position);
  const fraction = position - first;
  titles.style.setProperty('--title-offset', -1 - fraction);
  if (first === drawnTitle) return;
  drawnTitle = first;
  rows.forEach((button, i) => {
    const step = first + i - 3;
    const [number, name] = button.children;
    number.textContent = String(bookIndex(step) + 1).padStart(2, '0');
    name.textContent = bookAt(step).title;
    button.dataset.step = step;
    button.setAttribute('aria-current', String(i === 3));
    const outside = i === 0 || i === rows.length - 1;
    button.tabIndex = outside ? -1 : 0;
    button.setAttribute('aria-hidden', String(outside));
    const scale = name.scrollWidth ? Math.min(1, name.clientWidth / name.scrollWidth) : 1;
    name.style.transform = 'scaleX(' + scale + ')';
  });
}

function draw() {
  const start = Math.floor(position);
  const fraction = position - start;
  faces.forEach(({strip, cells, slots}, faceIndex) => {
    strip.style.transform = 'translateX(' + (-350 * fraction) + 'px)';
    cells.forEach((cell, i) => {
      const step = start - selectionSlot + 2 * faceIndex + i;
      const book = bookAt(step);
      const visible = i < slots || fraction > 0;
      const ready = visible && step === selected && step === position;
      cell.dataset.step = step;
      cell.tabIndex = visible ? 0 : -1;
      cell.setAttribute('aria-hidden', String(!visible));
      if (cell.firstChild.src !== book.image) cell.firstChild.src = book.image;
      if (ready) {
        cell.href = book.href;
        cell.removeAttribute('role');
        cell.setAttribute('aria-label', (book.coverOnly ? 'Open cover: ' : 'Read ') + book.title + ' (new tab)');
      } else {
        cell.removeAttribute('href');
        cell.setAttribute('role', 'button');
        cell.setAttribute('aria-label', 'Select ' + book.title);
      }
    });
  });
  updateTitles();
}

function slide(step, fromCover = false, focusCover = false) {
  cancelAnimationFrame(frame);
  target = step;
  selected = fromCover ? step : null;
  const from = position;
  const start = performance.now();
  const duration = from === step || matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 0 : Math.min(640, 270 + Math.abs(step - from) * 60);
  function tick(time) {
    const t = duration ? Math.min(1, (time - start) / duration) : 1;
    position = t === 1 ? step : from + (step - from) * (1 - (1 - t) ** 3);
    draw();
    if (t < 1) frame = requestAnimationFrame(tick);
    else if (focusCover) stage.querySelector('.shelf-cover[href]')?.focus({preventScroll: true});
  }
  tick(start);
}

function layoutFaces() {
  faces.forEach(face => face.element.remove());
  const slots = collection === books ? visibleSlots : Math.min(collection.length, visibleSlots);
  const offset = (visibleSlots - slots) * 78;
  faces = Array.from({length: Math.ceil(slots / 2)}, (_, i) =>
    createFace(i, Math.min(2, slots - 2 * i), offset));
  const base = Array.from({length: slots + 1}, (_, i) =>
    [offset - 6 + i * 156, 997 - (2 - Math.abs(i % 4 - 2)) * 156]);
  const line = base.map(point => point.join(',')).join(' ');
  const cast = base.slice().reverse().map(([x, y]) => [x + 8, y + 86].join(',')).join(' ');
  stage.querySelector('#base-shadow').setAttribute('d', 'M' + line);
  stage.querySelector('#cast-shadow').setAttribute('d', 'M' + line + ' L' + cast + ' Z');
  titles.style.left = 'calc(' + (1.5 + offset / 1237 * 100) + ' * var(--shelf-unit))';
}

function selectFilter(category) {
  cancelAnimationFrame(frame);
  collection = category === 'all' ? books : books.filter(book => book.category === category);
  position = target = initialStep;
  selected = drawnTitle = drag = null;
  dragged = false;
  stage.classList.remove('dragging');
  layoutFaces();
  const count = collection.length;
  titles.replaceChildren();
  rows = Array.from({length: 7}, () => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    const number = document.createElement('span');
    number.setAttribute('aria-hidden', 'true');
    button.append(number, document.createElement('span'));
    li.append(button);
    titles.append(li);
    return button;
  });
  filters.forEach(button => {
    const active = button.dataset.filter === category;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const status = document.querySelector('#filter-status');
  if (status) status.textContent = 'Showing ' + count + (count === 1 ? ' book.' : ' books.');
  draw();
}

filters.forEach(button => button.addEventListener('click', () => selectFilter(button.dataset.filter)));
scene.addEventListener('click', event => {
  const control = event.target.closest('[data-step]');
  if (!control) return;
  if (dragged && event.detail) {
    event.preventDefault();
    return;
  }
  if (control.hasAttribute('href')) return;
  event.preventDefault();
  const cover = control.classList.contains('shelf-cover');
  slide(Number(control.dataset.step), cover, cover && event.detail === 0);
});
scene.addEventListener('keydown', event => {
  const vertical = titles.contains(event.target) && ['ArrowUp', 'ArrowDown'].includes(event.key);
  if (vertical || event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    slide(target + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1));
  } else if (event.target.matches('.shelf-cover') &&
      (event.key === ' ' || (event.key === 'Enter' && !event.target.hasAttribute('href')))) {
    event.preventDefault();
    if (!event.repeat) event.target.click();
  }
});
titles.addEventListener('wheel', event => {
  if (!event.deltaY || event.ctrlKey) return;
  event.preventDefault();
  if (position === target) slide(target + Math.sign(event.deltaY));
}, {passive: false});
scene.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  dragged = false;
  const axis = titles.contains(event.target) ? 'clientY' : 'clientX';
  drag = {id: event.pointerId, axis, start: event[axis]};
});
window.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const distance = event[drag.axis] - drag.start;
  if (!dragged) {
    if (Math.abs(distance) < 5) return;
    cancelAnimationFrame(frame);
    selected = null;
    dragged = true;
    drag.origin = position;
    scene.setPointerCapture(event.pointerId);
    stage.classList.add('dragging');
  }
  const stepDistance = drag.axis === 'clientY'
    ? titles.querySelector('li').offsetHeight * .74
    : scene.clientWidth * .155 * standardSlots / visibleSlots;
  position = drag.origin - distance / stepDistance;
  draw();
});
function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  drag = null;
  stage.classList.remove('dragging');
  if (dragged) slide(Math.round(position));
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

catalog.hidden = true;
shelf.hidden = false;
function resize() {
  const width = scene.clientWidth;
  const preferredWidth = Math.min(1040, Math.max(700, window.innerHeight));
  const slots = Math.max(standardSlots, 2 * Math.round(4 * width / preferredWidth));
  const designWidth = 1237 + (slots - standardSlots) * 156;
  const scale = width / designWidth;
  scene.style.setProperty('--shelf-unit', (12.37 * scale) + 'px');
  stage.style.width = designWidth + 'px';
  stage.style.transform = 'scale(' + scale + ')';
  stage.querySelector('.shelf-ground').setAttribute('width', designWidth);
  if (visibleSlots !== slots) {
    visibleSlots = slots;
    layoutFaces();
  }
  drawnTitle = null;
  draw();
}
selectFilter('all');
resize();
new ResizeObserver(resize).observe(scene);
window.addEventListener('resize', resize);
