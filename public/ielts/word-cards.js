// All hit boxes use the same uncropped page surface as the answer layer.
// Coordinates in the per-volume index are ten-thousandths of that page.
const ieltsWords = (() => {
  const card = document.createElement('aside');
  card.className = 'vocab-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-labelledby', 'vocab-title');
  card.hidden = true;
  card.innerHTML = `
    <button type="button" class="vocab-close" aria-label="Close word card">×</button>
    <div class="vocab-heading">
      <strong id="vocab-title"></strong>
      <span class="vocab-pos"></span>
      <span class="vocab-ipa"></span>
    </div>
    <p class="vocab-en"></p>
    <p class="vocab-zh" lang="zh-CN"></p>`;
  document.body.append(card);

  let selected, leaveTimer, index;
  function close() {
    clearTimeout(leaveTimer);
    selected?.classList.remove('word-active');
    selected = null;
    card.hidden = true;
  }
  function leave(event) {
    if (event.pointerType === 'touch') return;
    clearTimeout(leaveTimer);
    // Give the pointer time to cross the small gap between word and definition.
    leaveTimer = setTimeout(close, 160);
  }
  function show(word, entry) {
    const toggling = selected === word;
    close();
    if (toggling) return;
    closeAnswer();
    selected = word;
    word.classList.add('word-active');
    const [name, pos, ipa, english, chinese] = entry;
    card.querySelector('strong').textContent = name;
    card.querySelector('.vocab-pos').textContent = pos + '.';
    card.querySelector('.vocab-ipa').textContent = '/' + ipa + '/';
    card.querySelector('.vocab-en').textContent = english;
    card.querySelector('.vocab-zh').textContent = chinese;
    const box = word.getBoundingClientRect();
    const margin = 10, gap = 6;
    const above = box.top - margin - gap;
    const below = innerHeight - box.bottom - margin - gap;
    card.style.maxHeight = Math.max(80, above, below) + 'px';
    card.hidden = false;
    card.scrollTop = 0;
    const left = (box.left + box.right - card.offsetWidth) / 2;
    card.style.left = Math.max(margin, Math.min(innerWidth - card.offsetWidth - margin, left)) + 'px';
    const top = below >= card.offsetHeight || below >= above
      ? box.bottom + gap : box.top - gap - card.offsetHeight;
    card.style.top = Math.max(margin, top) + 'px';
  }

  card.querySelector('button').onclick = close;
  card.addEventListener('pointerenter', () => clearTimeout(leaveTimer));
  card.addEventListener('pointerleave', leave);
  document.addEventListener('pointerdown', e => {
    if (!card.contains(e.target) && !e.target.closest('.vocab-word')) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close() });
  window.addEventListener('blur', close);
  window.addEventListener('resize', close);
  window.addEventListener('scroll', close, {passive: true});

  function load(volume) {
    if (!index) {
      index = fetch('/ielts/words/' + volume + '.json?v=cards6')
        .then(response => {
          if (!response.ok) throw new Error(response.status);
          return response.json();
        }).catch(error => {
          console.warn('Could not load IELTS word cards', error);
          index = null; // allow retry on the next page
        });
    }
    return index;
  }
  async function attach(surface, volume, page) {
    const data = await load(volume);
    if (!surface.isConnected || !data?.pages[page - 1]?.length) return;
    const layer = document.createElement('div');
    layer.className = 'vocab-layer';
    for (const [id, x, y, width, height] of data.pages[page - 1]) {
      const word = document.createElement('span');
      word.className = 'vocab-word';
      word.dataset.entry = id;
      word.textContent = data.cards[id][0] + ' ';
      word.style.cssText = 'left:' + x / 100 + '%;top:' + y / 100 +
        '%;width:' + width / 100 + '%;height:' + height / 100 + '%';
      layer.append(word);
    }
    layer.addEventListener('click', event => {
      const word = event.target.closest('.vocab-word');
      if (!word || getSelection()?.isCollapsed === false) return;
      show(word, data.cards[word.dataset.entry]);
    });
    layer.addEventListener('pointerover', event => {
      if (event.target === selected) clearTimeout(leaveTimer);
    });
    layer.addEventListener('pointerout', event => {
      if (event.target === selected) leave(event);
    });
    // A grouped answer target spans “Questions 15 and 16”. Keep the printed
    // numbers clickable for answers, but let the words open their definitions.
    // Blanks and ordinary number boxes retain priority over OCR punctuation.
    surface.append(layer);
  }
  return {attach, close, load};
})();

