const { lessons: l, practice, json } = require('./reading-data.cjs');
require('./verify-reading.cjs')();
const { chromium } = require('playwright');
(async () => {
    let b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-networking', '--disable-dev-shm-usage'] });
    try {
        let popups = 0, completed = 0;
        let ids = ['06', '07', '01', '02', '03', '04', '05', '08', '09', '10'];
        async function check(i) {
            let page = await b.newPage({ viewport: { width: 1200, height: 860 }, reducedMotion: 'reduce' });
            page.setDefaultTimeout(15000);
            try {
                await page.route('**/*', r => r.request().url().startsWith('http://127.0.0.1:5175/') ? r.continue() : r.abort());
                await page.goto('http://127.0.0.1:5175/?open=reading&article=' + i + '#text', { waitUntil: 'domcontentloaded' });
                await page.waitForSelector('.sentence-marker');
                const syntax = json('app/article' + i + 'Syntax.json');
                const additions = json('app/readingSupplements.json');
                const data = l[i].sentences.map(s => {
                    const x = syntax[s.id], units = [], frames = [];
                    function walk(n) {
                        if (n.kind === 'clause')
                        frames.push(n.englishLabel);
                        if (n.kind === 'unit')
                        units.push([n.text.trim(), n.englishLabel]);
                        else n.children.forEach(walk);
                    }
                    s.structureNodes.forEach(walk);
                    return { p: practice(i, s), id: s.id, t: s.text, z: s.translation, n: s.note, u: units, frames, extra: s.pdfNotes.flatMap(p => { let v = additions[p.title]; return v?.article === i && v?.sentence === s.id ? [v.text] : []; }), v: x.predicates.map(p => [p.text, p.role]), tips: x.clauses.filter(c => c.explanation).map(c => c.explanation), g: s.pdfNotes.filter(p => p.entry === 'grammar').map(p => p.text) }; });
                let x = await page.evaluate(async (data) => {
                    let errors = [], count = 0, $ = s => document.querySelector(s), wait = () => new Promise(r => setTimeout(r, 6)), norm = t => t.replace(/\s/g, '');
                    for (let d of data) {
                        let row = $('.petal-line[data-sentence-id="' + d.id + '"]'), m = row.querySelector('button');
                        if (m.getAttribute('aria-pressed') !== 'true')
                            m.click();
                        await wait();
                        let vs = [...row.querySelectorAll('.verb-main,.verb-sub')], cs = [...row.querySelectorAll('[data-clause]')];
                        if (row.querySelector('p').textContent !== d.t)
                            errors.push([d.id, 'text']);
                        for (let role of ['main', 'sub'])
                            if (norm(vs.filter(v => v.classList.contains('verb-' + role)).map(v => v.textContent).join('')) !== norm(d.v.filter(v => v[1] === role).map(v => v[0]).join('')))
                                errors.push([d.id, role]);
                        for (let tip of d.tips)
                            if (!cs.some(c => c.dataset.explanation === tip))
                                errors.push([d.id, 'tip content']);
                        for (let c of cs) {
                            c.focus({ preventScroll: true });
                            await wait();
                            let tip = $('.petal-tip');
                            if (!tip || !c.dataset.explanation || tip.textContent !== c.dataset.clause + c.dataset.explanation)
                                errors.push([d.id, 'popup']);
                            count++;
                        }
                    }
                    return { errors, count };
                }, data);
                await page.getByRole('button', { name: 'Analysis', exact: true }).first().click();
                await page.waitForSelector('.notebook-jump');
                let y = await page.evaluate(async (data) => {
                    let errors = [], $ = s => document.querySelector(s), wait = () => new Promise(r => setTimeout(r, 10)), click = async (s) => { if ($(s))
                        $(s).click(); await wait(); };
                    for (let d of data) {
                        await click('.notebook-jump summary');
                        document.querySelectorAll('.notebook-jump nav button')[d.id - 1].click();
                        await wait();
                        if (!$('.notebook-sheet').dataset.sentenceId.endsWith('-' + d.id))
                            errors.push([d.id, 'selection']);
                        await click('.notebook-tab-structure');
                        await click('.clause-entry');
                        let n = $('.notebook-analysis-note'), u = [...document.querySelectorAll('.sentence-constituent')].map(e => [e.querySelector('[data-word]').textContent.trim(), e.querySelector('strong').textContent]);
                        if (JSON.stringify([...document.querySelectorAll('.clause-tag span[lang=en]')].map(e => e.textContent)) !== JSON.stringify(d.frames))
                            errors.push([d.id, 'frames']);
                        if (n?.textContent !== d.n)
                            errors.push([d.id, 'note', n?.textContent?.slice(0, 20)]);
                        let clean = arr => arr.map(([t, l]) => [t.replace(/["“”]/g, '').trim(), l]).filter(([t]) => t && !/^(?:—|[.][)]|and|but|or|yet|nor)$/i.test(t));
                        if (JSON.stringify(clean(u)) !== JSON.stringify(clean(d.u)))
                            errors.push([d.id, 'units', u.length, d.u.length]);
                        if (d.g.some(t => !$('.notebook-content')?.textContent.includes(t)))
                            errors.push([d.id, 'grammar']);
                        await click('.notebook-tab-translation');
                        if (d.extra.some(t => !$('.notebook-content')?.textContent.includes(t)))
                            errors.push([d.id, 'extra']);
                        if ($('.student-sentence-translation')?.textContent !== d.z)
                            errors.push([d.id, 'translation']);
                        await click('.notebook-tab-practice');
                        function match(selector, t) { if ($(selector)?.textContent !== t)
                            errors.push([d.id, selector]); }
                        match('.student-paraphrase-sentence', d.p.paraphrase);
                        match('.student-paraphrase-note', d.p.paraphraseNote);
                        await click('.student-subtabs button:last-child');
                        match('.student-reuse-pattern', d.p.reuse.pattern);
                        let prompt = '.student-reuse-prompt', answer = '.student-reuse-answer';
                        match(prompt, d.p.reuse.zh);
                        if (!$(answer)?.hidden)
                            errors.push([d.id, 'initial']);
                        await click(prompt);
                        match(answer, d.p.reuse.en);
                        if ($(answer)?.hidden || $(prompt)?.getAttribute('aria-expanded') !== 'true')
                            errors.push([d.id, 'open']);
                        await click(prompt);
                        if (!$(answer)?.hidden || $(prompt)?.getAttribute('aria-expanded') !== 'false')
                            errors.push([d.id, 'close']);
                    }
                    return errors;
                }, data);
                popups += x.count;
                completed += data.length;
                if (x.errors.length || y.length)
                    process.exitCode = 1;
                console.log(i, data.length, x.count, 'errors', x.errors.length, y.length, JSON.stringify(x.errors.slice(0, 6)), JSON.stringify(y.slice(0, 6)));
                if (i === '06' || i === '07') {
                    const [number, row, word] = i === '06' ? [18, 22, 'balladeer'] : [34, 97, 'practise'];
                    await page.goto('about:blank');
                    await page.goto('http://127.0.0.1:5175/?open=reading&article=' + i + '#text', { waitUntil: 'domcontentloaded' });
                    await page.locator('[id^="text-word-' + i + '-' + number + '-' + row + '-"]').first().click();
                    await page.locator('.word-file-collocations').click();
                    const flag = page.locator('.word-family-distinction-flag').first();
                    await flag.click();
                    const detail = page.locator('.word-family-distinction[aria-live]');
                    await detail.waitFor({ state: 'visible' });
                    if (!(await detail.innerText()).includes(word))
                        throw Error('missing distinction ' + word);
                    await flag.click();
                    await detail.waitFor({ state: 'hidden' });
                    console.log('confirmed', word);
                }
            }
            catch (e) {
                process.exitCode = 1;
                console.log(i, e.message.slice(0, 240), (await page.locator('body').innerText()).slice(0, 160));
            }
            finally {
                await page.close();
            }
        }
        await Promise.all([0, 1].map(async () => { while (ids.length)
            await check(ids.shift()); }));
        if (completed !== 547 || popups !== 370)
            throw Error('Unexpected counts: ' + completed + ' sentences, ' + popups + ' popups');
    }
    finally {
        await b.close();
    }
})();
