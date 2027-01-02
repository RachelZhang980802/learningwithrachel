// Coordinates are fractions of a 531 × 657 pt page. The SVG and scan share
// the same viewport even when a spread is fitted to a different window.
const ns = 'http://www.w3.org/2000/svg';
const measure = document.createElement('canvas').getContext('2d');
const color = '#c30b69';
const width = 531;
const height = 657;

function element(parent, tag, attributes) {
  const node = document.createElementNS(ns, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  parent.append(node);
  return node;
}

function place(node, [x, y, w, h]) {
  Object.assign(node.style, {
    position: 'absolute', left: x * 100 + '%', top: y * 100 + '%',
    width: w * 100 + '%', height: h * 100 + '%',
  });
}

function print(svg, row, text, kind) {
  const [x, y, w, h] = row;
  const size = kind === 'gloss' ? 7 : kind === 'ink' ? 12 : 10;
  measure.font = 'bold ' + size + 'px Arial, sans-serif';
  const natural = measure.measureText(text).width;
  const limit = w * width - 1;
  const length = Math.min(natural, limit);
  const inset = kind === 'ink' ? 0 : w * width < 120 ? (w * width - length) / 2 : 1;
  const t = element(svg, 'text', {
    x: x * width + inset, y: (y + .92 * h) * height,
    'font-family': 'Arial, sans-serif', 'font-weight': 'bold', 'font-size': size,
    fill: color, textLength: length, lengthAdjust: 'spacingAndGlyphs',
  });
  t.textContent = text;
}

export function drawCollegeAnswer({item, layer, flag}) {
  const id = 'solution-' + item.id;
  flag.setAttribute('aria-controls', id);
  if (item.work) {
    // Separate-paper activities have no space for prose in the scan.
    const response = document.createElement('section');
    response.className = 'college-work';
    response.id = id;
    response.setAttribute('aria-label', item.label);
    const heading = document.createElement('strong');
    heading.textContent = item.label;
    const text = document.createElement('p');
    text.textContent = item.answer;
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', '收起并返回原题');
    close.addEventListener('click', () => {
      flag.click();
      flag.focus();
      flag.scrollIntoView({block: 'center'});
    });
    response.append(heading, close, text);
    layer.closest('#reader').after(response);
    response.scrollIntoView({block: 'nearest'});
    return;
  }
  if (item.note) {
    // Bibliographies and search examples are separate-paper tasks with no ruled area.
    const note = document.createElement('aside');
    note.id = id;
    note.className = 'fixed-answer-line college-reference';
    // Use the outer edge of the exercise so that all prompts stay readable.
    if (item.printedPage === 450) note.style.bottom = (1 - 348 / height) * 100 + '%';
    else note.style.top = (item.printedPage === 404 ? 164 : 201) / height * 100 + '%';
    note.textContent = item.answer;
    note.addEventListener('click', e => { e.stopPropagation(); flag.click(); });
    layer.append(note);
    note.scrollIntoView({block: 'nearest', inline: 'nearest'});
    return;
  }
  const svg = element(layer, 'svg', {
    id, class: 'fixed-answer-annotation', role: 'img', 'aria-label': item.answer,
    viewBox: '0 0 531 657', preserveAspectRatio: 'none',
  });
  place(svg, [0, 0, 1, 1]);
  item.answerRows?.forEach((row, i) => print(svg, row, item.answerLines[i]));
  if (item.answerRows && flag.classList.contains('college-editorial')) {
    const row = item.answerRows[0];
    const badge = element(svg, 'text', {
      x: item.printedPage % 2 ? 42 : 69, y: (row[1] + .92 * row[3]) * height,
      'font-size': 9, fill: '#884111', 'text-anchor': 'middle',
    });
    badge.textContent = '示例';
  }
  for (const [x, y, w, h] of item.choices || []) {
    if (item.options) {
      element(svg, 'rect', {
        x: x * width, y: y * height, width: w * width, height: h * height,
        rx: 3, fill: 'none', stroke: color, 'stroke-width': 1.1,
      });
      continue;
    }
    element(svg, 'ellipse', {
      cx: (x + w / 2) * width, cy: (y + h / 2) * height,
      rx: w * width / 2, ry: h * height / 2,
      fill: 'none', stroke: color, 'stroke-width': 1.35,
    });
  }
  for (const [kind, value, row] of item.marks || []) {
    if (kind === 'ink' || kind === 'gloss') {
      print(svg, row, value, kind);
      continue;
    }
    const [x, y, w, h] = row;
    const baseline = (y + (kind === 'strike' ? .55 : .93) * h) * height;
    for (const dy of kind === 'double' ? [0, 1.8] : [0]) {
      element(svg, 'line', {
        x1: x * width, x2: (x + w) * width, y1: baseline + dy, y2: baseline + dy,
        stroke: color, 'stroke-width': 1,
      });
    }
  }
  if (item.inkImage) {
    const img = document.createElement('img');
    img.alt = '教师版批注';
    img.className = 'fixed-answer-annotation';
    place(img, item.inkBox);
    const [x, y, w, h] = item.clip;
    img.style.clipPath = 'inset(' + [y, 1 - x - w, 1 - y - h, x].map(v => v * 100 + '%').join(' ') + ')';
    img.src = 'library/college-writing/' + item.inkImage;
    layer.append(img);
  }
}

export function collegeFlag(flag, item) {
  if (item.tipOnly) return;
  if (!item.answerRows) {
    flag.className = 'fixed-answer-flag college-marker';
    place(flag, item.box);
  } else {
    // A single button owns all the disjoint clickable lines in one response.
    flag.className = 'fixed-answer-flag college-rows';
    const [left, top, w, h] = item.box;
    place(flag, item.box);
    for (const row of item.answerRows) {
      const target = document.createElement('span');
      place(target, [(row[0] - left) / w, (row[1] - top) / h, row[2] / w, row[3] / h]);
      flag.append(target);
    }
  }
  if (item.work) {
    flag.classList.add('college-example');
    flag.textContent = item.work === '教师版' ? '答' : '例';
    flag.setAttribute('aria-label', item.label);
  } else if (item.options) {
    flag.classList.add('college-example');
    flag.textContent = '例';
    flag.title = item.label + '（个人选择可不同）';
    flag.setAttribute('aria-label', flag.title);
  } else if (['editorial', 'guidance'].includes(item.sourceType)) {
    flag.classList.add('college-editorial');
  }
}


// Personal responses are independent of the sample shown by the margin button.
const personalResponses = new Map();
export function addInventory(layer, item, closeAnswers) {
  const selected = personalResponses.get(item.id) || new Set();
  personalResponses.set(item.id, selected);
  const buttons = item.options.map(({label, box}, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'college-check';
    button.dataset.inventory = item.id;
    button.title = '自评 · ' + label + (item.multiple ? '（可多选）' : '');
    button.setAttribute('aria-label', button.title + ' · ' + item.label.split(' · 自评')[0]);
    button.setAttribute('aria-pressed', String(selected.has(index)));
    place(button, box);
    button.addEventListener('pointerdown', event => event.stopPropagation());
    button.addEventListener('click', event => {
      event.stopPropagation();
      closeAnswers();
      const wasSelected = selected.has(index);
      if (!item.multiple) selected.clear();
      if (wasSelected) selected.delete(index);
      else selected.add(index);
      buttons.forEach((node, n) => node.setAttribute('aria-pressed', String(selected.has(n))));
    });
    layer.append(button);
    return button;
  });
}
