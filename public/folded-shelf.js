// Detail bounds use the 180 × 240 cover proof as a common coordinate system.
const bindings = {
  'mythology': {ratio: 0.76333, color: '#171615', ink: '#f2dfac', trim: '#c6a569', style: 'classic medallion', credit: 'Edith Hamilton', crop: [30, 72, 119, 86]},
  'holt': {ratio: 0.87639, color: '#162766', ink: '#ffffff', trim: '#e8b151', style: 'sans banner', credit: 'Holt Social Studies', crop: [3, 119, 173, 114], title: 'World History · Holt'},
  'mcdougal': {ratio: 0.88034, color: '#113679', ink: '#ffffff', trim: '#cc3630', style: 'sans banner', credit: 'Ancient Through Early Modern Times', crop: [10, 161, 156, 78], title: 'World History · McDougal Littell'},
  'world-history-people-nations': {ratio: 0.77596, color: '#86251d', ink: '#ffe6a1', trim: '#e7b85d', style: 'classic medallion', credit: 'World History', crop: [31, 55, 117, 165]},
  'golden-thread': {ratio: 0.74375, color: '#644628', ink: '#fff0cf', trim: '#bf9e63', style: 'classic banner', credit: 'Allen C. Guelzo · James Hankins', crop: [1, 127, 175, 62]},
  'clash-civilizations': {ratio: 0.65826, color: '#101010', ink: '#fffef2', trim: '#f9d847', style: 'clash', credit: 'Samuel P. Huntington'},
  'fall-civilizations': {ratio: 0.66055, color: '#ac1021', ink: '#fff8e8', trim: '#221f20', style: 'empire sans', credit: 'Paul Cooper', crop: [0, 0, 180, 61]},
  'decline-fall-roman-empire': {ratio: 1, color: '#573b26', ink: '#fff3da', trim: '#d4ae75', style: 'classic banner', credit: 'Edward Gibbon', crop: [4, 95, 172, 113]},
  'light-and-darkness': {ratio: 0.6719, color: '#efcc94', ink: '#372718', trim: '#aa6928', style: 'classic banner chinese', credit: '简明西方文明史', crop: [0, 117, 180, 120]},
  'storybook': {ratio: 0.80194, color: '#ffe47e', ink: '#ad291c', trim: '#663d8c', style: 'playful sans', credit: 'Louie Stowell', crop: [23, 166, 85, 55]},
  'writing-1': {ratio: 0.6768, color: '#183819', ink: '#ffffff', trim: '#aac63e', style: 'think', credit: '大学思辨英语教程', crop: [2, 2, 75, 122], spine: '大学思辨英语教程 · 写作 1'},
  'good-writing': {ratio: 0.62131, color: '#fff6dd', ink: '#191915', trim: '#218ba2', style: 'medallion typewriter', credit: 'Neal Allen · Anne Lamott', crop: [48, 99, 84, 70]},
  'english-grammar-in-use': {ratio: 0.74224, color: '#4683be', ink: '#ffffff', trim: '#ffcf37', style: 'cambridge sans', credit: 'Raymond Murphy'},
  'english-grammar-in-use-supplementary-exercises': {ratio: 0.74124, color: '#4784c0', ink: '#ffffff', trim: '#ffcf37', style: 'cambridge sans', credit: 'Louise Hashemi · Raymond Murphy', spine: 'Grammar in Use · Supplementary Exercises'},
  'college-writing': {ratio: 0.80944, color: '#cedeed', ink: '#1e2030', trim: '#ab1b2b', style: 'langan sans', credit: 'Zoé L. Albright · John Langan', crop: [1, 18, 133, 73]},
  'descriptosaurus': {ratio: 0.77278, color: '#48294e', ink: '#ffc045', trim: '#ef7e2d', style: 'sans purple', credit: 'Alison Wilcox', crop: [23, 71, 135, 125]},
  'descriptosaurus-grammar': {ratio: 0.70778, color: '#f19829', ink: '#192d4c', trim: '#24516b', style: 'sans orange', credit: 'Alison Wilcox', crop: [13, 73, 154, 142], spine: 'Descriptosaurus · Grammar Companion'},
  'plot-twists': {ratio: 0.77278, color: '#506dfa', ink: '#ffffff', trim: '#124c5c', style: 'twists sans', credit: 'Margot Winter'},
  'great-american-short-stories': {ratio: 0.7, color: '#e2e0db', ink: '#282421', trim: '#dc9129', style: 'banner', credit: 'Jennifer Cognard-Black', crop: [0, 130, 180, 109]},
  'dialogue-thesaurus': {ratio: 0.77278, color: '#b73728', ink: '#fff2d9', trim: '#e27739', style: 'duet', credit: 'Dahlia Evans', crop: [2, 100, 176, 111]},
  'strong-verb-thesaurus': {ratio: 0.77278, color: '#fffefa', ink: '#aa1f25', trim: '#2c5663', style: 'verbs', credit: 'Zoe Blessing', crop: [5, 155, 169, 84]},
  'writing-great-fiction': {ratio: 0.77278, color: '#492b50', ink: '#fff4e5', trim: '#ccaf95', style: 'classic banner', credit: 'James Hynes', crop: [45, 145, 125, 92]},
  'just-enough-grammar': {ratio: 0.59056, color: '#fcfcf6', ink: '#145793', trim: '#25a96b', style: 'sans illustrated', credit: 'Gabriele Stobbe', crop: [16, 133, 146, 83]},
};

for (let n = 4; n <= 21; n++) {
  const palette = ['#24384a', '#283343', '#34303f', '#3d2c2e', '#263b43'];
  bindings['cambridge-' + n] = {
    ratio: 0.66667,
    color: palette[(n - 4) % palette.length],
    ink: '#f7f0dc',
    trim: '#d5ae62',
    style: 'cambridge sans',
    credit: 'Cambridge University Press & Assessment',
    spine: 'CAMBRIDGE IELTS ' + n
  };
}

const root = document.querySelector('.folded-shelf');
const catalog = document.querySelector('[data-shelf-catalog]');
const books = [...catalog.querySelectorAll('.book-card')].map(card => {
  const url = new URL(card.href);
  const id = url.searchParams.get('book') || url.pathname.split('/').pop().split('.')[0];
  const binding = bindings[id] || {
    ratio: 0.7, color: '#473732', ink: '#fff8e8', trim: '#c6a569', style: 'classic', credit: ''
  };
  return {
    ...binding,
    id,
    title: binding.title || card.querySelector('strong').textContent,
    url: card.querySelector('img').src,
    href: card.href
  };
});
const picks = root.dataset.featured.split(' ').map(id => Math.max(0, books.findIndex(book => book.id === id)));
const find = selector => root.querySelector(selector);
const stage = find('#stage'), rack = find('#volumes'), title = find('#current');
const paintings = [...root.querySelectorAll('.paint')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
const two = n => String(n).padStart(2, '0');
const wrap = (x, n) => ((x % n) + n) % n;
const duration = 11200;
let stageWidth, stageHeight, bookHeight, depth, spacing;
let active = picks[1], caption, drag, slide = 0;
let playing = false, frame, oldTime;
let time = reduced ? 1 : 0;
let target = time;

function illustration(book, rect) {
  const [x, y, w, h] = rect;
  const crop = document.createElement('span');
  crop.className = 'detail';
  const img = new Image();
  img.draggable = false;
  img.alt = '';
  img.src = book.url;
  img.style.width = 18000 / w + '%';
  img.style.height = 24000 / h + '%';
  img.style.left = -100 * x / w + '%';
  img.style.top = -100 * y / h + '%';
  crop.append(img);
  crop.style.setProperty('--ratio', book.ratio * w * 240 / (h * 180));
  return crop;
}

function bindBook(el, book) {
  const { color, ink, trim, style, credit, crop: rect } = book;
  el.classList.add(...style.split(' '));
  el.style.setProperty('--cloth', color);
  el.style.setProperty('--foil', ink);
  el.style.setProperty('--trim', trim);
  const spine = el.querySelector('.spine');
  const back = el.querySelector('.back');
  const name = spine.querySelector('strong');
  name.textContent = book.spine || book.title.split('：')[0];
  back.innerHTML = '<span class="back-title"></span><span class="credit"></span><span class="rule"></span><span class="back-art"></span>';
  back.querySelector('.back-title').textContent = name.textContent;
  back.querySelector('.credit').textContent = credit;
  if (rect) {
    const art = illustration(book, rect);
    if (rect[3] > rect[2])
      art.classList.add('tall');
    back.querySelector('.back-art').append(art);
    const tip = spine.querySelector('i');
    const sideArt = art.cloneNode(true);
    tip.replaceChildren(sideArt);
    tip.classList.add('illustrated-tip');
    const texture = art.cloneNode(true);
    texture.classList.add('texture');
    spine.prepend(texture);
  }
  if (style === 'think') {
    const original = new Image();
    original.src = 'writing-1-pages/page-249.jpg';
    original.className = 'original';
    original.alt = '';
    original.draggable = false;
    back.replaceChildren(original);
  }
}
let turn = 0, turnTarget = 0;

function faceBack(on) {
  turnTarget = on ? 1 : 0;
  title.setAttribute('aria-pressed', on);
}

function makeBook(book, i) {
  const shadow = document.createElement('div'), wrapBox = document.createElement('div');
  shadow.className = 'shadow';
  wrapBox.className = 'wrapper';
  wrapBox.innerHTML = `<button type="button" class="volume">
   <span class="face back"></span>
   <span class="face pages top"></span>
   <span class="face pages"></span>
   <span class="face pages edge"></span>
   <span class="face spine"><small>${two(i + 1)}</small><strong></strong><i>✥</i></span>
   <span class="face front"><img draggable="false" alt=""></span>
  </button>`;
  const el = wrapBox.firstChild, spine = el.querySelector('.spine');
  el.setAttribute('aria-label', book.title);
  el.querySelector('img').src = book.url;
  bindBook(el, book);
  if (book.id.startsWith('cambridge-')) {
    const texture = document.createElement('span');
    texture.className = 'texture';
    const textureImage = new Image();
    textureImage.src = book.url;
    textureImage.alt = '';
    textureImage.draggable = false;
    texture.append(textureImage);
    spine.prepend(texture);
  }
  el.onclick = event => {
    if (!event.detail || !drag?.moved) choose(i);
  };
  rack.append(shadow, wrapBox);
  return { el, shadow, wrapBox, spine, ratio: book.ratio, index: i };
}

function measure() {
  stageWidth = stage.clientWidth;
  stageHeight = stage.clientHeight;
  bookHeight = Math.min(stageHeight * .75, stageWidth * (stageWidth < 620 ? .68 : .425));
  depth = bookHeight * clamp(stageWidth / stageHeight * .063, .144, .179);
  spacing = depth * 1.31;
  for (const item of items) {
    const { el, spine, ratio } = item;
    const w = bookHeight * ratio;
    item.width = w;
    el.style.width = w + 'px';
    el.style.height = bookHeight + 'px';
    el.querySelector('.back').style.fontSize = Math.min(w * .115, bookHeight * .087) + 'px';
    item.wrapBox.hidden = false;
    spine.style.width = depth + 'px';
    spine.style.transform = 'rotateY(-90deg) translateX(' + (-depth) + 'px)';
    spine.style.fontSize = bookHeight * .052 + 'px';
    const label = spine.querySelector('strong');
    label.style.fontSize = bookHeight * .052 + 'px';
    const available = el.classList.contains('empire') ? .47 : .645;
    label.classList.remove('long');
    label.style.width = '';
    if (label.offsetWidth > bookHeight * available * 1.27) {
      label.classList.add('long');
      label.style.width = bookHeight * available + 'px';
      label.style.fontSize = bookHeight * .043 + 'px';
      if (label.offsetHeight > depth * .85)
        label.style.fontSize = bookHeight * .037 + 'px';
    } else if (label.offsetWidth > bookHeight * available) {
      label.style.fontSize = bookHeight * .052 * bookHeight * available / label.offsetWidth + 'px';
    }
    const top = el.querySelector('.top');
    top.style.width = w + 'px';
    top.style.height = depth + 'px';
    top.style.transform = 'translateZ(' + (-depth) + 'px) rotateX(90deg)';
    const pages = el.querySelector('.pages:not(.top)');
    pages.style.width = w + 'px';
    pages.style.height = depth + 'px';
    pages.style.transform = 'translateY(' + bookHeight + 'px) rotateX(-90deg)';
    const edge = el.querySelector('.edge');
    edge.style.width = depth + 'px';
    edge.style.height = bookHeight + 'px';
    edge.style.background = 'repeating-linear-gradient(90deg,#aea189 0,#faf3dc 1px,#e9dfc4 2px)';
    edge.style.transform = 'translateX(' + w + 'px) rotateY(90deg)';
    el.querySelector('.back').style.transform = 'translate3d(' + w + 'px,0,' + (-depth) + 'px) rotateY(180deg)';
  }
  caption = -1;
  draw();
}

function showTitle(i) {
  if (caption === i)
    return;
  caption = i;
  const n = books.length;
  title.textContent = books[i].title;
  title.setAttribute('aria-label', 'Flip ' + books[i].title);
  title.style.fontSize = '';
  const max = stageWidth * (stageWidth < 620 ? .84 : .72);
  if (title.offsetWidth > max)
    title.style.fontSize = parseFloat(getComputedStyle(title).fontSize) * max / title.offsetWidth + 'px';
  find('.ticker').style.setProperty('--offset', title.offsetWidth / 2 + Math.max(22, stageWidth * .04) + 'px');
  find('#left').textContent = books[wrap(i - 1, n)].title.split('：')[0];
  find('#right').textContent = books[wrap(i + 1, n)].title.split('：')[0];
  for (const button of root.querySelectorAll('.ticker button')) {
    button.lang = /[一-龥]/.test(button.textContent) ? 'zh-CN' : 'en';
  }
}

function showTurn(i, open, shelf) {
  if (!turn)
    return 0;
  return turn * mix(i === caption ? 1 : 0, smooth(open * 4), shelf);
}

function draw() {
  // First exchange the two featured books, then bring the neighboring spines into view.
  const hand = smooth((time - .16) / .235);
  const shelf = smooth((time - .56) / .285);
  const n = books.length;
  const index = time < .277 ? picks[0] : active;
  showTitle(index);
  find('#art').style.clipPath = 'inset(' + shelf * 49.99 + '% 0 round 5px)';
  find('#art').style.opacity = 1 - smooth((shelf - .56) / .44);
  paintings[0].style.transform = 'translateY(' + (-hand * 103) + '%) scale(' + (1.06 - time * .1) + ')';
  paintings[1].style.transform = 'translateY(' + ((1 - hand) * 103) + '%) scale(' + (1.025 + time * .04) + ')';
  const reveal = Math.min(1.22, (stageHeight * .81) / bookHeight, (stageWidth * .8) / (bookHeight * Math.max(.86, books[index].ratio)));
  const center = active + slide;
  const focusWidth = 1.065 * mix(
    items[wrap(Math.floor(center), n)].width,
    items[wrap(Math.ceil(center), n)].width,
    smooth(center - Math.floor(center))
  );
  const first = Math.ceil(center - n / 2);
  for (const item of items) {
    const { index: i, wrapBox, shadow, el, width: w } = item;
    const offset = first + wrap(i - first, n) - center;
    const near = 1 - Math.abs(offset);
    const open = smooth(near);
    const side = Math.sign(offset);
    let x = offset * spacing + side * (focusWidth * .5 - spacing * .42) * smooth(Math.abs(offset));
    let y = -bookHeight * .035;
    let angle = mix(90 + side * 3.5, 11, open);
    let roll = 0, tilt = 0, scale = 1 + open * .065, visibility = 1;
    let order = 100 - Math.round(Math.abs(offset) * 8);
    if (time < .845) {
      if (i === picks[0] && hand < 1) {
        x = bookHeight * .24 * hand;
        y = -stageHeight * 1.17 * hand - stageHeight * .03;
        angle = 26 - time * 46 + hand * 18;
        roll = -10 + hand * 16;
        tilt = 13 + hand * 10;
        scale = reveal;
        order = 110;
      } else if (i === active) {
        x = mix(-bookHeight * .18 * (1 - hand), x, shelf);
        y = mix(stageHeight * 1.17 * (1 - hand) - stageHeight * .03, y, shelf);
        angle = mix(31 - 12 * smooth((time - .32) / .28), angle, shelf);
        tilt = 12 * (1 - shelf);
        roll = (9 - 16 * smooth((time - .28) / .34)) * (1 - shelf);
        scale = mix(reveal, scale, shelf);
        order = 109;
      } else {
        const entrance = smooth((time - .555 - Math.abs(offset) * .012) / .216);
        x += side * (stageWidth * .58 + bookHeight * .18) * (1 - entrance);
        angle += side * 13 * (1 - entrance);
        visibility = entrance;
      }
    }
    if (n % 2 === 1)
      visibility *= smooth((n / 2 - Math.abs(offset)) / .45);
    if (Math.abs(x) > stageWidth * .5 + bookHeight || visibility < .001 || Math.abs(y) > stageHeight * .5 + bookHeight * .9) {
      wrapBox.hidden = shadow.hidden = true;
      continue;
    }
    wrapBox.hidden = shadow.hidden = false;
    wrapBox.style.opacity = visibility;
    wrapBox.style.zIndex = order;
    el.tabIndex = shelf > .7 || index === i ? 0 : -1;
    const orientation = showTurn(i, open, shelf);
    angle = mix(angle, 180 - angle, orientation);
    const rad = angle * Math.PI / 180;
    const width = scale * (Math.abs(Math.cos(rad)) * w + Math.abs(Math.sin(rad)) * depth);
    const halfHeight = bookHeight * scale / 2;
    // Keep the nearest corner on the same plane as the book turns.
    const zCorrection = (w * Math.abs(Math.sin(rad)) + depth * Math.abs(Math.cos(rad))) * .5;
    wrapBox.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    el.style.transform = `perspective(${bookHeight * 5.5}px) scale(${scale})
   rotateZ(${roll}deg) rotateX(${tilt}deg) translateZ(${-zCorrection}px)
   rotateY(${angle}deg) translate3d(${-w / 2}px,${-bookHeight / 2}px,${depth / 2}px)`;
    shadow.style.width = width + 'px';
    shadow.style.height = 2 * halfHeight + 'px';
    shadow.style.setProperty('--blur', bookHeight * mix(.054, .013, shelf) + 'px');
    shadow.style.transform = 'translate(' + (x - width * .5 - bookHeight * .04) + 'px,' + (y - halfHeight + bookHeight * .093) + 'px) rotate(' + roll + 'deg)';
    shadow.style.opacity = visibility * mix(.31, .225, shelf);
  }
}

function tick(now) {
  const dt = Math.min(55, now - oldTime);
  oldTime = now;
  if (playing) {
    target = Math.min(1, target + dt / duration);
    time = target;
    if (time === 1)
      playing = false;
  } else {
    time = mix(time, target, reduced ? 1 : 1 - Math.exp(-dt / 95));
    if (Math.abs(time - target) < .00045)
      time = target;
  }
  turn = mix(turn, turnTarget, reduced ? 1 : 1 - Math.exp(-dt / 235));
  if (Math.abs(turn - turnTarget) < .001)
    turn = turnTarget;
  if (!drag?.moving)
    slide *= reduced ? 0 : Math.exp(-dt / 156);
  if (Math.abs(slide) < .001)
    slide = 0;
  draw();
  const moving = playing || turn !== turnTarget || time !== target || (slide !== 0 && !drag?.moving);
  frame = moving ? requestAnimationFrame(tick) : 0;
}

function animate() {
  if (frame)
    return;
  oldTime = performance.now();
  frame = requestAnimationFrame(tick);
}

function seek(t) {
  if (t < .39 && active === picks[0])
    active = picks[1];
  playing = false;
  target = clamp(t);
  animate();
}

function choose(i) {
  if (time < .845) {
    active = caption;
    time = Math.max(time, .425);
    seek(1);
    return;
  }
  if (i === active) {
    window.open(books[i].href, '_blank', 'noopener');
    return;
  }
  const n = books.length;
  slide += wrap(active - i + n / 2, n) - n / 2;
  active = i;
  seek(1);
}

function move(dir) {
  if (time < .845) {
    active = caption;
    time = target = 1;
  }
  choose(wrap(active + dir, books.length));
}

function replay() {
  active = picks[1];
  slide = 0;
  turn = 0;
  faceBack(false);
  time = target = 0;
  playing = true;
  animate();
}

title.onclick = () => {
  playing = false;
  if (time > .15 && time < .4)
    target = time < .277 ? .12 : .47;
  else if (time > .56 && time < .845)
    target = 1;
  else
    target = time;
  faceBack(!turnTarget);
  animate();
};

function toggleAnimation() {
  faceBack(false);
  if (time >= .999) {
    replay();
    return;
  }
  target = time;
  playing = !playing;
  animate();
}

stage.onclick = e => {
  if (!drag?.moved && !e.target.closest('.volume'))
    toggleAnimation();
};
find('#left').onclick = () => move(-1);
find('#right').onclick = () => move(1);
let wheelEnd = 0;

stage.addEventListener('wheel', e => {
  if (e.ctrlKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX))
    return;
  e.preventDefault();
  if (performance.now() > wheelEnd && Math.abs(e.deltaX) > 3)
    move(Math.sign(e.deltaX));
  wheelEnd = performance.now() + 160;
}, { passive: false });

stage.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0)
    return;
  drag = { x: e.clientX, y: e.clientY, startTime: time, id: e.pointerId };
};

stage.onpointermove = e => {
  if (!drag || drag.id !== e.pointerId)
    return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 6)
    return;
  if (!drag.moved) {
    drag.horizontal = Math.abs(dx) > Math.abs(dy);
    if (drag.horizontal && time < .845) {
      active = caption;
      time = target = 1;
    }
    stage.setPointerCapture(e.pointerId);
    drag.moved = true;
  }
  if (drag.horizontal) {
    seek(1);
    drag.moving = true;
    slide = clamp(-dx / (spacing * 1.6), -3, 3);
    draw();
  } else
    seek(drag.startTime - dy / (stageHeight * 1.08));
};

stage.onpointerup = stage.onpointercancel = e => {
  if (!drag || drag.id !== e.pointerId)
    return;
  if (drag.moving) {
    const shift = Math.round(slide);
    active = wrap(active + shift, books.length);
    slide -= shift;
    drag.moving = false;
    animate();
  }
  if (drag.moved && !drag.horizontal && target > .82)
    seek(1);
  drag.id = null;
};

root.onkeydown = e => {
  if (e.metaKey || e.altKey || e.ctrlKey)
    return;
  if (e.key === ' ') {
    e.preventDefault();
    toggleAnimation();
  }
  if (e.key.toLowerCase() === 'f')
    title.click();
  if (e.key.toLowerCase() === 'r')
    replay();
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    seek(target + (e.key === 'ArrowDown' ? .1 : -.1));
  }
};

const items = books.map(makeBook);
root.hidden = false;
catalog.hidden = true;
measure();
new ResizeObserver(measure).observe(stage);
document.fonts.ready.then(measure);
if (!reduced) {
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting || entries[0].intersectionRatio < .58)
      return;
    observer.disconnect();
    if (target === 0 && !turnTarget) {
      playing = true;
      animate();
    }
  }, { threshold: [0, .58] });
  observer.observe(stage);
}

document.querySelector('[data-filter="all"]')?.addEventListener('click', () => {
  seek(1);
  root.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' });
});
