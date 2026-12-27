'use strict';

const deck = window.themeSlides;
const get = id => document.getElementById(id);
const viewer = get('viewer');
const stage = get('stage');
const canvas = get('picture');
const slideLinks = document.querySelectorAll('[data-slide-link]');
const context = canvas.getContext('2d', { alpha: false });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const width = canvas.width;
const height = canvas.height;
const asset = name => 'assets/' + name;
const pageId = number => String(number).padStart(2, '0');

const cache = new Map();
const videos = new Map();
let page = 0;
let step = 0;
let revision = 0;
let loading = false;
let playback;

function loadImage(name) {
  if (!cache.has(name)) {
    const image = new Image();
    image.src = asset(name);
    cache.set(name, { image, ready: image.decode() });
  }
  return cache.get(name).ready;
}

function prepare(slide) {
  const names = new Set([slide.base]);
  for (const group of slide.steps) {
    names.add(group.patch[0]);
    for (const effect of group.effects) {
      if (effect.image) names.add(effect.image[0]);
    }
  }
  return Promise.all([...names].map(loadImage));
}

function drawImage(rect, dy = 0) {
  if (!rect) return;
  const [name, x, y] = rect;
  context.drawImage(cache.get(name).image, x, y + dy);
}

function paint() {
  const slide = deck[page];
  context.drawImage(cache.get(slide.base).image, 0, 0);
  for (const group of slide.steps.slice(0, step)) drawImage(group.patch);
}

function drawEffect(effect, elapsed) {
  const rect = effect.image;
  if (!rect) return;
  const [, x, y, w, h] = rect;
  const progress = effect.ms ? Math.min(1, elapsed / effect.ms) : 1;
  if (effect.type === 'fly') {
    drawImage(rect, (height - y) * (1 - progress));
    return;
  }
  if (progress >= 1) {
    drawImage(rect);
    return;
  }
  context.save();
  context.beginPath();
  if (effect.type === 'blinds') {
    const band = h / 6;
    for (let row = 0; row < 6; row++) context.rect(x, y + row * band, w, band * progress);
  }
  if (effect.type === 'checker') {
    const cellWidth = w / 6;
    const cellHeight = h / 6;
    for (let row = 0; row < 6; row++) {
      for (let column = 0; column < 6; column++) {
        const offset = row % 2 ? cellWidth * (1 - progress) : 0;
        context.rect(x + column * cellWidth + offset, y + row * cellHeight, cellWidth * progress, cellHeight);
      }
    }
  }
  if (effect.type === 'random-bars' || effect.type === 'dissolve') {
    const columns = effect.type === 'random-bars' ? 1 : 32;
    const rows = 24;
    const cellWidth = w / columns;
    const cellHeight = h / rows;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const rank = (Math.imul(row + 1, 2654435761) ^ Math.imul(column + 1, 1597334677)) >>> 0;
        if (rank / 4294967296 < progress) {
          context.rect(x + column * cellWidth, y + row * cellHeight, cellWidth, cellHeight);
        }
      }
    }
  }
  if (effect.type === 'strips') {
    const edge = (w + h) * progress;
    context.moveTo(x + w - edge, y);
    context.lineTo(x + w, y);
    context.lineTo(x + w, y + edge);
    context.closePath();
  }
  context.clip();
  drawImage(rect);
  context.restore();
}

function stopPlayback(commit = false) {
  if (!playback) return;
  const current = playback;
  playback = undefined;
  cancelAnimationFrame(current.frame);
  if (current.video) current.video.pause();
  if (commit) {
    if (current.group) step++;
    paint();
    updateControls();
  }
}

function playGroup(group) {
  const duration = reducedMotion.matches ? 0 : Math.max(...group.effects.map(effect => effect.ms));
  if (!duration) {
    step++;
    paint();
    updateControls();
    return;
  }
  const current = { group, frame: 0 };
  playback = current;
  const start = performance.now();
  function frame(now) {
    if (now - start >= duration) {
      stopPlayback(true);
      return;
    }
    paint();
    for (const effect of group.effects) drawEffect(effect, now - start);
    current.frame = requestAnimationFrame(frame);
  }
  current.frame = requestAnimationFrame(frame);
}

function transitionVideo(filename) {
  if (!videos.has(filename)) {
    const video = document.createElement('video');
    video.src = asset(filename);
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    videos.set(filename, video);
  }
  return videos.get(filename);
}

function playTransition(filename) {
  const video = transitionVideo(filename);
  const current = { video, frame: 0 };
  playback = current;
  video.currentTime = 0;
  function frame() {
    if (playback !== current) return;
    if (video.ended) {
      stopPlayback(true);
      return;
    }
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) context.drawImage(video, 0, 0, width, height);
    current.frame = requestAnimationFrame(frame);
  }
  video.play().then(() => {
    if (playback === current) current.frame = requestAnimationFrame(frame);
  }).catch(() => {
    if (playback === current) stopPlayback(true);
  });
}

function updateControls() {
  const slide = deck[page];
  const ready = step < slide.steps.length;
  get('current').textContent = pageId(slide.number);
  get('total').textContent = deck.length;
  const action = ready ? 'Play animation' : 'Next slide';
  get('advance-label').textContent = action;
  get('advance').disabled = loading || (!ready && page === deck.length - 1);
  get('prev').disabled = page === 0;
  get('next').disabled = page === deck.length - 1;
  get('step').textContent = slide.steps.length ? 'Animation ' + step + ' / ' + slide.steps.length : '';
  stage.dataset.page = slide.number;
  stage.dataset.step = step;
  for (const link of slideLinks) {
    link.hidden = loading || slide.number !== Number(link.dataset.slide) || step < Number(link.dataset.step);
  }
  stage.setAttribute('aria-label', 'Slide ' + slide.number + ': ' + (loading ? 'Loading' : ready || page < deck.length - 1 ? action : 'End of presentation'));
  get('slide-text').textContent = slide.text || '';
}

function readPage() {
  const number = Number(new URLSearchParams(location.hash.slice(1)).get('slide'));
  return Number.isInteger(number) && number >= 1 && number <= deck.length ? number - 1 : 0;
}

async function showPage(index, { historyMode = 'push', forward = false } = {}) {
  if (index < 0 || index >= deck.length) return;
  const previousPage = page;
  const previousFinished = step === deck[page].steps.length;
  stopPlayback();
  const ticket = ++revision;
  page = index;
  step = 0;
  loading = true;
  updateControls();
  if (historyMode === 'push' && location.hash !== '#slide=' + (page + 1)) {
    history.pushState(null, '', '#slide=' + (page + 1));
  }
  const slide = deck[index];
  try {
    await prepare(slide);
    if (ticket !== revision) return;
    if (document.body.classList.contains('full-slide')) {
      viewer.style.setProperty('--slide-backdrop', 'url("' + asset(slide.base) + '")');
    }
    loading = false;
    updateControls();
    if (!reducedMotion.matches && forward && previousFinished && previousPage + 1 === page && slide.transition) {
      playTransition(slide.transition);
    } else {
      paint();
    }
    if (deck[index + 1]) {
      prepare(deck[index + 1]).catch(() => {});
      if (deck[index + 1].transition) transitionVideo(deck[index + 1].transition);
    }
  } catch (error) {
    if (ticket !== revision) return;
    get('step').textContent = 'Slide could not be loaded';
    console.error(error);
  }
}

function advance() {
  if (loading) return;
  if (playback) {
    stopPlayback(true);
    return;
  }
  const group = deck[page].steps[step];
  if (group) playGroup(group);
  else showPage(page + 1, { forward: true });
}

function reverse() {
  if (loading) return;
  if (playback) {
    stopPlayback();
    paint();
  } else if (step > 0) {
    step--;
    paint();
    updateControls();
  } else {
    showPage(page - 1);
  }
}

function hideJump() {
  get('jump').hidden = true;
  get('jump-toggle').setAttribute('aria-expanded', 'false');
}

function setPresentation(active) {
  viewer.classList.toggle('presentation', active);
  get('exit-presentation').hidden = !active;
  if (active) stage.focus({ preventScroll: true });
  else get('fullscreen').focus({ preventScroll: true });
}

async function fullscreen() {
  if (viewer.classList.contains('presentation')) {
    if (document.fullscreenElement === viewer) await document.exitFullscreen();
    setPresentation(false);
    return;
  }
  try {
    await viewer.requestFullscreen?.();
  } catch {
    // Embedded browsers may reserve fullscreen. The slide can still fill the viewport.
  }
  setPresentation(true);
}

get('prev').addEventListener('click', () => showPage(page - 1));
get('next').addEventListener('click', () => showPage(page + 1, { forward: true }));
get('advance').addEventListener('click', advance);
stage.addEventListener('click', advance);
get('replay').addEventListener('click', () => showPage(page, { historyMode: 'none' }));
get('fullscreen').addEventListener('click', fullscreen);
get('exit-presentation').addEventListener('click', fullscreen);
get('jump-toggle').addEventListener('click', () => {
  if (!get('jump').hidden) {
    hideJump();
    return;
  }
  get('jump').hidden = false;
  get('jump-toggle').setAttribute('aria-expanded', 'true');
  get('jump-page').value = page + 1;
  get('jump-page').focus();
  get('jump-page').select();
});
get('jump').addEventListener('submit', event => {
  event.preventDefault();
  const target = get('jump-page').valueAsNumber - 1;
  hideJump();
  get('jump-toggle').focus();
  showPage(target);
});
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('#jump, #jump-toggle')) hideJump();
});
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && viewer.classList.contains('presentation')) setPresentation(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && viewer.classList.contains('presentation') && !document.fullscreenElement) {
    setPresentation(false);
    return;
  }
  if (event.key === 'Escape' && !get('jump').hidden) {
    hideJump();
    get('jump-toggle').focus();
    return;
  }
  if (event.altKey || event.metaKey || event.ctrlKey || event.target.closest('input')) return;
  if (event.key === ' ' && event.target.closest('button') && event.target !== stage) return;
  // USB presentation remotes normally identify themselves as a keyboard.
  // Different models use different keys for the same two buttons, so accept
  // the common browser, PowerPoint, and media-key names here.
  const key = event.key && event.key !== 'Unidentified' ? event.key : event.code;
  const shortcuts = {
    ' ': advance,
    ArrowRight: advance,
    PageDown: advance,
    Enter: advance,
    N: advance,
    n: advance,
    MediaTrackNext: advance,
    BrowserForward: advance,
    Next: advance,
    ArrowLeft: reverse,
    PageUp: reverse,
    Backspace: reverse,
    P: reverse,
    p: reverse,
    MediaTrackPrevious: reverse,
    BrowserBack: reverse,
    Previous: reverse,
    // Some USB remotes report their previous/next buttons as vertical arrows.
    // Route them through the animation-aware controls instead of jumping over
    // the remaining reveal groups on the current slide.
    ArrowUp: reverse,
    ArrowDown: advance,
    Home: () => showPage(0),
    End: () => showPage(deck.length - 1),
    r: () => showPage(page, { historyMode: 'none' }),
    f: fullscreen
  };
  const action = shortcuts[key];
  if (action) {
    event.preventDefault();
    if (!event.repeat) action();
  }
});
let touchStart;
stage.addEventListener('touchstart', event => { touchStart = event.changedTouches[0]; }, { passive: true });
stage.addEventListener('touchend', event => {
  const touch = event.changedTouches[0];
  if (!touchStart) return;
  const dx = touch.clientX - touchStart.clientX;
  const dy = touch.clientY - touchStart.clientY;
  touchStart = undefined;
  if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy)) return;
  event.preventDefault();
  showPage(page + (dx < 0 ? 1 : -1), { forward: dx < 0 });
}, { passive: false });
window.addEventListener('popstate', () => showPage(readPage(), { historyMode: 'none' }));
showPage(readPage(), { historyMode: 'none' });
