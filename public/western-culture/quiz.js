(() => {
  'use strict';
  const root = document.querySelector('[data-quiz-root]');
  const stage = document.querySelector('.quiz-app');
  const tabs = [...document.querySelectorAll('[data-quiz-chapter]')];
  const viewport = document.querySelector('.quiz-question-viewport');
  const previous = document.querySelector('[data-quiz-previous]');
  const next = document.querySelector('[data-quiz-next]');
  const drawer = document.querySelector('[data-quiz-index-drawer]');
  const panel = document.querySelector('#quiz-index-panel');
  const bookmark = document.querySelector('[data-quiz-index-toggle]');
  const groups = document.querySelector('[data-quiz-index-groups]');
  const dismiss = document.querySelector('[data-quiz-index-dismiss]');
  const status = document.querySelector('[data-quiz-status]');
  if (!root || !stage || !viewport || !drawer) return;

  const originalTurnArt = { previous: previous.innerHTML, next: next.innerHTML };
  function renderTurnArt(chapter) {
    for (const [direction, button] of [['previous', previous], ['next', next]]) {
      button.dataset.artChapter = chapter;
      if (chapter === 'one') {
        button.innerHTML = originalTurnArt[direction];
        continue;
      }
      const label = direction === 'previous' ? '← Previous' : 'Next →';
      button.innerHTML = `<svg viewBox="0 0 1254 1254" aria-hidden="true" focusable="false">
        <image href="assets/quiz/nav-${chapter}-${direction}-v1.png" width="1254" height="1254"/>
        <text class="quiz-turn-label" x="627" y="1070" text-anchor="middle" dominant-baseline="middle">${label}</text>
      </svg>`;
    }
  }

  const storageKey = 'western-culture.quiz.v1';
  const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  const emptyState = () => ({ activeChapter: 'one', positions: {}, answers: {} });
  let saved = emptyState();
  try {
    const value = JSON.parse(localStorage.getItem(storageKey));
    if (value && typeof value === 'object') {
      saved = {
        activeChapter: typeof value.activeChapter === 'string' ? value.activeChapter : 'one',
        positions: value.positions && typeof value.positions === 'object' ? value.positions : {},
        answers: value.answers && typeof value.answers === 'object' ? value.answers : {}
      };
    }
  } catch { /* Practice remains available when browser storage is unavailable. */ }

  let chapters = [];
  let activeChapter = saved.activeChapter;
  let activeIndex = 0;
  let answerRevealed = false;
  let indexOpen = false;
  let hoverTimer;
  let drag = null;
  let suppressClick = false;

  const currentChapter = () => chapters.find(chapter => chapter.id === activeChapter);
  const currentQuestion = () => currentChapter()?.questions[activeIndex];
  const questionKey = (item, index) => String(item.number || index + 1);
  const correctLetters = item => String(item.answer || '').toUpperCase().match(/[A-D]/g) || [];
  function recordedAnswer(item, index) {
    const answer = saved.answers[activeChapter]?.[questionKey(item, index)];
    if (!answer || !/^[A-D]$/.test(answer.choice)) return null;
    return { choice: answer.choice, correct: correctLetters(item).includes(answer.choice) };
  }
  function persist() {
    saved.activeChapter = activeChapter;
    saved.positions[activeChapter] = activeIndex;
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); }
    catch {
      const note = document.querySelector('[data-quiz-storage-note]');
      note.hidden = false;
      note.textContent = 'Your answers cannot be saved in this browser. You can still continue practicing.';
    }
  }

  function renderQuestion() {
    const chapter = currentChapter();
    const item = currentQuestion();
    const record = recordedAnswer(item, activeIndex);
    const letters = correctLetters(item);
    const options = item.options.map((option, optionIndex) => {
      const letter = String.fromCharCode(65 + optionIndex);
      const selected = record?.choice === letter;
      return `<li><button class="quiz-option ${letters.includes(letter) ? 'is-answer' : ''}" type="button" data-quiz-option="${letter}" aria-pressed="${selected}">
        <span class="quiz-option-letter">${letter}</span><span class="quiz-option-text">${escapeHtml(option)}</span>
      </button></li>`;
    }).join('');
    root.innerHTML = `<article class="quiz-question ${answerRevealed ? 'is-revealed' : ''}">
      <p class="quiz-question-kicker">Question ${String(activeIndex + 1).padStart(2, '0')} / ${chapter.questions.length}</p>
      <button class="quiz-question-trigger" type="button" data-quiz-toggle aria-pressed="${answerRevealed}" aria-label="${answerRevealed ? 'Hide' : 'Show'} the correct answer: ${escapeHtml(item.question)}">
        <span class="quiz-question-copy">${escapeHtml(item.question)}</span>
      </button>
      <ol class="quiz-options" aria-label="Answer options">${options}</ol>
      <p class="quiz-answer-note">${answerRevealed ? `Correct answer: ${letters.join(', ')}` : ''}</p>
    </article>`;
    previous.disabled = activeIndex === 0;
    next.disabled = activeIndex === chapter.questions.length - 1;
  }

  function updateIndexStates() {
    const chapter = currentChapter();
    groups.querySelectorAll('[data-quiz-jump]').forEach(button => {
      const index = Number(button.dataset.quizJump);
      const record = recordedAnswer(chapter.questions[index], index);
      const result = record ? (record.correct ? 'correct' : 'incorrect') : 'unanswered';
      button.dataset.result = result;
      button.setAttribute('aria-label', `Question ${index + 1}, ${result}${index === activeIndex ? ', current question' : ''}`);
      if (index === activeIndex) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
  }
  function renderIndex() {
    const chapter = currentChapter();
    document.querySelector('[data-quiz-index-chapter]').textContent = chapter.label;
    groups.innerHTML = Array.from({ length: Math.ceil(chapter.questions.length / 25) }, (_, groupIndex) => {
      const start = groupIndex * 25;
      const end = Math.min(start + 25, chapter.questions.length);
      const range = `${String(start + 1).padStart(2, '0')}–${end}`;
      const buttons = chapter.questions.slice(start, end).map((_, offset) => {
        const index = start + offset;
        return `<button class="quiz-index-number" type="button" data-quiz-jump="${index}">${String(index + 1).padStart(2, '0')}</button>`;
      }).join('');
      return `<section class="quiz-index-group" aria-label="Questions ${range}"><h3>${range}</h3><div class="quiz-index-grid">${buttons}</div></section>`;
    }).join('');
    panel.scrollTop = 0;
    updateIndexStates();
  }
  function setQuestion(index, { focus = false } = {}) {
    const chapter = currentChapter();
    if (!chapter) return;
    activeIndex = Math.max(0, Math.min(Number.isInteger(index) ? index : 0, chapter.questions.length - 1));
    answerRevealed = false;
    renderQuestion();
    viewport.scrollTop = 0;
    updateIndexStates();
    persist();
    if (focus) viewport.focus({ preventScroll: true });
    status.textContent = `${chapter.label}. Question ${activeIndex + 1} of ${chapter.questions.length}.`;
  }
  function renderChapter(id) {
    const chapter = chapters.find(item => item.id === id) || chapters[0];
    activeChapter = chapter.id;
    stage.dataset.scene = chapter.id;
    renderTurnArt(chapter.id);
    tabs.forEach(tab => {
      const selected = tab.dataset.quizChapter === activeChapter;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    viewport.setAttribute('aria-labelledby', `quiz-tab-${activeChapter}`);
    renderIndex();
    setIndexOpen(false);
    setQuestion(saved.positions[activeChapter] ?? 0);
  }

  function setIndexOpen(open, { returnFocus = false } = {}) {
    clearTimeout(hoverTimer);
    indexOpen = open;
    drawer.classList.toggle('is-open', open);
    drawer.classList.remove('is-dragging');
    drawer.style.removeProperty('transform');
    panel.inert = !open;
    bookmark.setAttribute('aria-expanded', String(open));
    document.querySelector('[data-quiz-index-chevron]').textContent = open ? '›' : '‹';
    dismiss.hidden = !open;
    if (returnFocus) bookmark.focus({ preventScroll: true });
  }
  bookmark.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !indexOpen && !drag) {
      hoverTimer = setTimeout(() => setIndexOpen(true), 250);
    }
  });
  bookmark.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
  bookmark.addEventListener('click', () => {
    if (suppressClick) { suppressClick = false; return; }
    setIndexOpen(!indexOpen);
  });
  bookmark.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    clearTimeout(hoverTimer);
    suppressClick = false;
    drag = { id: event.pointerId, startX: event.clientX, width: drawer.getBoundingClientRect().width, initial: indexOpen, moved: false, reveal: indexOpen ? drawer.getBoundingClientRect().width : 0 };
    bookmark.setPointerCapture(event.pointerId);
  });
  bookmark.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const delta = drag.startX - event.clientX;
    if (Math.abs(delta) < 5 && !drag.moved) return;
    drag.moved = true;
    drag.reveal = Math.max(0, Math.min(drag.width, (drag.initial ? drag.width : 0) + delta));
    drawer.classList.add('is-dragging');
    drawer.style.transform = `translateX(${drag.width - drag.reveal}px)`;
  });
  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const completed = drag;
    drag = null;
    if (bookmark.hasPointerCapture(event.pointerId)) bookmark.releasePointerCapture(event.pointerId);
    if (completed.moved) {
      suppressClick = true;
      setIndexOpen(event.type === 'pointercancel' ? completed.initial : completed.reveal >= completed.width * .4);
    }
  }
  bookmark.addEventListener('pointerup', finishDrag);
  bookmark.addEventListener('pointercancel', finishDrag);
  document.querySelector('[data-quiz-index-close]').addEventListener('click', () => setIndexOpen(false, { returnFocus: true }));
  dismiss.addEventListener('click', () => setIndexOpen(false, { returnFocus: true }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && (indexOpen || drag)) {
      drag = null;
      setIndexOpen(false, { returnFocus: true });
    }
  });
  groups.addEventListener('click', event => {
    const button = event.target.closest('[data-quiz-jump]');
    if (!button) return;
    setIndexOpen(false);
    setQuestion(Number(button.dataset.quizJump), { focus: true });
  });

  root.addEventListener('click', event => {
    const option = event.target.closest('[data-quiz-option]');
    if (option) {
      const item = currentQuestion();
      const choice = option.dataset.quizOption;
      const correct = correctLetters(item).includes(choice);
      saved.answers[activeChapter] ||= {};
      saved.answers[activeChapter][questionKey(item, activeIndex)] = { choice, correct };
      persist();
      renderQuestion();
      updateIndexStates();
      root.querySelector(`[data-quiz-option="${choice}"]`).focus({ preventScroll: true });
      status.textContent = `${choice}. ${correct ? 'Correct' : 'Incorrect'}.`;
      return;
    }
    if (event.target.closest('[data-quiz-toggle]')) {
      answerRevealed = !answerRevealed;
      renderQuestion();
      root.querySelector('[data-quiz-toggle]').focus({ preventScroll: true });
      status.textContent = answerRevealed ? `Correct answer: ${correctLetters(currentQuestion()).join(', ')}.` : 'Correct answer hidden.';
    }
  });
  previous.addEventListener('click', () => setQuestion(activeIndex - 1));
  next.addEventListener('click', () => setQuestion(activeIndex + 1));
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => { renderChapter(tab.dataset.quizChapter); document.getElementById('quiz-menu').hidePopover(); });
    tab.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const target = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1) + tabs.length) % tabs.length;
      renderChapter(tabs[target].dataset.quizChapter);
      tabs[target].focus();
    });
  });
  viewport.addEventListener('keydown', event => {
    if (event.target.closest('button, a') || !currentChapter()) return;
    const destinations = { ArrowRight: activeIndex + 1, PageDown: activeIndex + 1, ArrowLeft: activeIndex - 1, PageUp: activeIndex - 1, Home: 0, End: currentChapter().questions.length - 1 };
    if (Object.hasOwn(destinations, event.key)) {
      event.preventDefault();
      setQuestion(destinations[event.key], { focus: true });
    }
  });

  fetch(new URL('assets/quiz-data.json', document.baseURI))
    .then(response => {
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      return response.json();
    })
    .then(payload => { chapters = payload; renderChapter(activeChapter); })
    .catch(error => { root.innerHTML = `<p class="quiz-error">Quiz data could not be loaded. Please refresh to try again. ${escapeHtml(error.message)}</p>`; });
})();
