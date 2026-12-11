const toolbar = document.querySelector('.reader-toolbar');
const tools = toolbar.querySelector('#reader-tools');
const handle = toolbar.querySelector('.reader-toolbar-handle');
const chinese = document.documentElement.lang.startsWith('zh');
const labels = chinese ? ['展开阅读工具', '收起阅读工具'] : ['Show reading tools', 'Hide reading tools'];
const dragThreshold = 12;
let expanded = true;
let gesture;
let dragged = false;

function setExpanded(next) {
  expanded = next;
  if (!expanded && tools.contains(document.activeElement)) handle.focus({preventScroll: true});
  toolbar.toggleAttribute('data-collapsed', !expanded);
  tools.inert = !expanded;
  handle.setAttribute('aria-expanded', String(expanded));
  handle.setAttribute('aria-label', expanded ? labels[1] : labels[0]);
}

function resetDrag() {
  gesture = undefined;
  toolbar.removeAttribute('data-dragging');
  toolbar.style.removeProperty('--toolbar-drag');
}

handle.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  const travel = toolbar.getBoundingClientRect().height + parseFloat(getComputedStyle(toolbar).top);
  gesture = {pointer: event.pointerId, start: event.clientY, travel};
  dragged = false;
  handle.setPointerCapture(event.pointerId);
});

handle.addEventListener('pointermove', event => {
  if (gesture?.pointer !== event.pointerId) return;
  const startOffset = expanded ? 0 : -gesture.travel;
  const offset = Math.min(0, Math.max(-gesture.travel, startOffset + event.clientY - gesture.start));
  toolbar.setAttribute('data-dragging', '');
  toolbar.style.setProperty('--toolbar-drag', offset + 'px');
});

handle.addEventListener('pointerup', event => {
  if (gesture?.pointer !== event.pointerId) return;
  const distance = event.clientY - gesture.start;
  dragged = Math.abs(distance) >= dragThreshold;
  resetDrag();
  if (dragged) setExpanded(distance > 0);
});

handle.addEventListener('lostpointercapture', event => {
  if (gesture?.pointer === event.pointerId) resetDrag();
});

handle.addEventListener('click', event => {
  if (!dragged || event.detail === 0) setExpanded(!expanded);
  dragged = false;
});

setExpanded(true);
handle.hidden = false;
