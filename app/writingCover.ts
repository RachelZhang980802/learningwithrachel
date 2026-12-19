export function setupWritingCover(root: HTMLElement, later: (fn: () => void, delay: number) => number) {
    const cover = root.querySelector<HTMLElement>("#cover")!;
    const title = cover.querySelector<HTMLElement>("h1")!;
    const shelf = cover.querySelector<HTMLElement>(".shelf")!;
    const mist = cover.querySelector<HTMLElement>(".mist")!;
    const unit = cover.querySelector<HTMLElement>(".unit-caption")!;
    const books = Array.from(shelf.querySelectorAll("a"));
    const names = books.map(b => b.querySelector("img")!.alt);
    const colors = ['#69442e', '#425872', '#a43821', '#183252', '#596043', '#86493b'];
    const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const animate = (el: HTMLElement, k: Keyframe[], d: number, delay = 0) => { if (!reduce)
        el.animate(k, { duration: d, delay, fill: 'backwards', easing: 'cubic-bezier(.18,.75,.2,1)' }); };
    title.replaceChildren();
    let n = 0;
    const letters = [...'Write What Matters'].map((c, i) => { const l = document.createElement('span'); l.textContent = c; if (c === ' ')
        l.className = 'space';
    else {
        l.dataset.letter = c;
        l.style.setProperty('--tone', ['#957245', '#915969', '#354a69', '#b97480', '#b65846', '#b77484', '#82776e', '#bc8548', '#418e84', '#7b834b', '#91844f', '#c6a131', '#b19632', '#79872b', '#ac7452', '#af6287'][n]);
        l.style.setProperty('--art', 'url("' + `/wwm/${String(++n).padStart(2, '0')}-${c}.webp` + '")');
    } ; title.append(l); animate(l, [{ opacity: 0, filter: 'blur(14px)', translate: '0 .3em' }, { opacity: 1, filter: 'blur(0)', translate: '0 0' }], 890, i * 48); return l; });
    let demo = true;
    books.forEach((b, i) => {
        animate(b, [{ translate: '0 110%' }, { translate: '0 0' }], 1100, 400 + i * 100);
        b.onpointerenter = e => { if (e.pointerType === 'mouse') {
            demo = false;
            show(i);
        } };
        b.onfocus = () => { if (b.matches(':focus-visible')) {
            demo = false;
            show(i);
        } };
        b.onblur = b.onclick = () => { demo = false; show(-1); };
    });
    function show(i: number, x: number | null = null) {
        if (!title.offsetWidth)
            return;
        const pos = (x ?? 0) * title.offsetWidth;
        const focus = x === null ? null : letters.find(l => l.dataset.letter && pos >= l.offsetLeft && pos < l.offsetLeft + l.offsetWidth);
        const k = focus ? letters.indexOf(focus) : -1;
        letters.forEach((l, j) => {
            const d = (l.offsetLeft + l.offsetWidth / 2) / title.offsetWidth - (x ?? (i + .5) / 6);
            const p = i < 0 ? 0 : Math.exp(-d * d * (x === null ? 48 : 120));
            const lit = l === focus;
            const shift = focus && !lit ? Math.sign(j - k) * Math.max(0, 1 - Math.abs(j - k) / 5) * (.024 + .099 * focus.offsetWidth / parseFloat(getComputedStyle(title).fontSize)) : 0;
            const lift = lit ? .095 : p * .043;
            l.style.transform = 'translate(' + shift + 'em,' + (-lift) + 'em) scale(' + (lit ? 1.22 : 1) + ')';
            l.style.color = x === null && p > .36 ? colors[i] : '';
            l.classList.toggle('lit', lit);
        });
        books.forEach((b, j) => {
            const d = j - i, on = d === 0 && i >= 0, linked = x !== null;
            b.classList.toggle('hot', on);
            b.classList.toggle('echo', linked);
            const rise = linked ? 3.8 * Math.exp(-1.5 * ((x ?? 0) * 6 - j - .5) ** 2) : on ? 15 : i >= 0 && Math.abs(d) === 1 ? 2 : 0;
            b.style.setProperty('--y', -rise + '%');
            b.style.setProperty('--x', (!linked && i >= 0 ? Math.sign(d) * .46 : 0) + 'vw');
            b.style.setProperty('--a', (on && !linked ? -.7 : 0) + 'deg');
            b.style.setProperty('--r', (on && !linked ? 4 : 0) + 'deg');
        });
        mist.style.transform = i < 0 ? '' : 'translate(' + ((2.5 - i) * .23) + '%, -.3%) scale(1.007)';
        if (i < 0 || x !== null) {
            unit.style.opacity = "0";
            return;
        }
        if (unit.textContent !== "0" + (i + 1) + names[i] || unit.style.opacity !== '1') {
            unit.innerHTML = '<small>0' + (i + 1) + '</small>' + names[i];
            unit.style.color = colors[i];
            unit.style.opacity = "1";
            animate(unit, [{ opacity: 0, translate: '0 5px' }, { opacity: 1, translate: '0 0' }], 400);
        }
    }
    function wave(x: number) { show(Math.min(5, Math.floor(x * 6)), x); }
    title.onpointerdown = title.onpointermove = e => { demo = false; const r = title.getBoundingClientRect(); wave(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); };
    title.onpointercancel = title.onpointerleave = shelf.onpointerleave = () => { show(-1); };
    if (!reduce) {
        letters.filter(l => l.dataset.letter).forEach((l, k) => later(() => demo && wave((l.offsetLeft + l.offsetWidth / 2) / title.offsetWidth), 2100 + k * 315));
        [3, 2, 4, -1].forEach((i, j) => later(() => demo && show(i), 7420 + j * 1550));
    }
    return () => {
        books.forEach(b => { b.onpointerenter = b.onfocus = b.onblur = b.onclick = null; });
        title.onpointerdown = title.onpointermove = title.onpointercancel = title.onpointerleave = shelf.onpointerleave = null;
    };
}
