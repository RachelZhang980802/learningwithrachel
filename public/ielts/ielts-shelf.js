// Front panel bounds in source pixels, excluding scan margins, binding and reverse.
const editions = {
  4:  ['#171538','#baa158', 16,17,1111,1560],
  5:  ['#201949','#c5ad58', 16,17,1111,1560],
  6:  ['#1c194a','#bda34a', 16,17,1111,1560],
  7:  ['#19163f','#b89c55', 16,17,1111,1560],
  8:  ['#25204c','#bb9e4d', 15,20,1120,1577],
  9:  ['#1b1465','#a5905d', 2,2,1274,1598],
  10: ['#23305c','#ac9655', 3,3,1245,1597],
  11: ['#271a43','#a48d49', 16,17,1111,1560],
  12: ['#243967','#6585ba', 14,25,1030,1502],
  13: ['#141b43','#b2a05d', 6,20,1151,1581],
  14: ['#0a0a10','#544b95', 4,4,1201,1596],
  15: ['#373941','#8c709c', 40,56,1090,1479],
  16: ['#1e2027','#675c9b', 46,72,1096,1421],
  17: ['#171923','#63549a'],
  18: ['#353b3d','#8274a5', 930,3,1596,920],
  19: ['#eb1f35','#9c0921', 4,64,1125,1534],
  20: ['#d10e29','#900e20', 806,4,1597,1058],
  21: ['#cf101d','#8e0b1d', 78,218,1050,1508]
};

// Runs after /folded-shelf.js. Reuse the shared volumes, controls and timeline.
// This file only binds the IELTS artwork, spine labels and physical proportions.
(() => {
  const cards = catalog.querySelectorAll('.book-card');
  items.forEach(item => {
    const {el, spine, index} = item;
    const card = cards[index];
    const number = Number(card.dataset.volume);
    const [cloth, band, left, top, right, bottom] = editions[number];
    const panel = card.querySelector('.book-card__image');
    const img = panel.querySelector('img');
    const front = el.querySelector('.front');

    // Preserve the separate reader URL of book 4. Never infer its number
    // from the reader filename or the item's position in the carousel.
    books[index].ratio = item.ratio = .72;
    el.classList.remove('classic');
    el.classList.add('cambridge', 'sans');
    el.style.setProperty('--cloth', cloth);
    el.style.setProperty('--trim', band);
    el.style.setProperty('--foil', '#fffaf1');
    spine.querySelector('.texture')?.remove();
    spine.querySelector('small').textContent = number;
    spine.querySelector('strong').innerHTML = 'CAMBRIDGE <b>IELTS</b>';
    spine.querySelector('i').textContent = '';
    el.querySelector('.back-title').textContent = books[index].title;
    el.querySelector('.credit').textContent = 'Cambridge University Press & Assessment';

    // Keep the complete artwork (including the vector typography on 17)
    // attached to the front face throughout each turn.
    front.dataset.volume = number;
    front.replaceChildren(panel);
    img.draggable = false;
    img.alt = '';
    img.loading = 'eager';
    if (left === undefined) return;
    function fit() {
      img.style.width = 100 * img.naturalWidth / (right - left) + '%';
      img.style.height = 100 * img.naturalHeight / (bottom - top) + '%';
      img.style.left = -100 * left / (right - left) + '%';
      img.style.top = -100 * top / (bottom - top) + '%';
    }
    if (img.naturalWidth) fit();
    else img.addEventListener('load', fit, {once:true});
  });
  measure();
})();

// Keep the course menu independent of the carousel controls.
const termsMenu = document.querySelector('.course-term-menu');
document.addEventListener('click', event => {
  if (!termsMenu.contains(event.target)) termsMenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && termsMenu.open) {
    termsMenu.open = false;
    termsMenu.querySelector('summary').focus();
  }
});
