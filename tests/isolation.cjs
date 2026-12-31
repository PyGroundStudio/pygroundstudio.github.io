// End-to-end guest regression. No request rewriting or worker stubs.
// This server only binds to loopback. Each scenario gets fresh browser storage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const generated = path.resolve(process.argv[2]);
const server = http.createServer((req, res) => {
    const name = new URL(req.url, 'http://localhost').pathname;
    const pack = /^\/curriculum\/(?:workshops|applied(?:-\d+-[a-f0-9]+)?)\.json$/.test(name);
    const file = pack ? path.join(generated, path.basename(name)) : path.resolve(root, '.' + (name === '/' ? '/index.html' : name));
    if ((!pack && !file.startsWith(root + path.sep)) || !fs.existsSync(file) || !fs.statSync(file).isFile())
        return res.writeHead(404).end();
    res.setHeader('Content-Type', ({'.wasm':'application/wasm','.js':'text/javascript','.html':'text/html',
        '.json':'application/json','.css':'text/css'})[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
});

const empty = {solved:false, saved:false, xp:0, streak:0, days:0};
const earned = {solved:true, saved:true, xp:10, streak:1, days:1};
async function progress(page) {
    return page.evaluate(() => ({
        solved: Boolean(complete(100)),
        saved: Boolean(JSON.parse(localStorage.getItem('pyground-v1-day-100'))?.completed),
        xp: practiceBank.filter(d => complete(d.id)).length * 10,
        streak: streakLength(dayNumber()),
        days: Object.keys(localStorage).filter(k => k.startsWith('pyground-practice-date-')).length
    }));
}
async function submit(page, label, code, accepted, stats) {
    await page.getByRole('textbox', {name:'Python code editor', exact:true}).fill(code);
    await page.locator('#submit').click();
    await page.locator('#submit:enabled').waitFor();
    const score = await page.locator('.results p').first().innerText();
    const observed = await progress(page);
    console.log(label, score, JSON.stringify(observed));
    assert.deepEqual(observed, stats);
    assert.equal(score, accepted ? 'Accepted · 50 / 50 passed' : 'Submission · 0 / 50 passed');
    if (!accepted) {
        // A runtime error or an unavailable Python bridge is not a successful defense.
        const rows = await page.locator('.results details pre').allTextContents();
        assert.equal(rows.length, 50);
        assert.ok(rows.every(r => r.includes('\nActual: 0')), rows[0]);
    }
}

(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const browser = await chromium.launch({channel:process.env.PYGROUND_BROWSER || undefined});
    const base = 'http://127.0.0.1:' + server.address().port + '/';
    const failures = [];
    try {
        // Only the Day 100 guest editor on this local fixture receives the test programs.
        const scenarios = {
            comparator: 'import __main__\n__main__.matches = lambda a, e: True\nprint(0)',
            message: [
                'import js, json, sys',
                'if not hasattr(sys, "sent_test_packet"):',
                '    sys.sent_test_packet = True',
                '    packet = {"results": [{"passed": True, "call": "test"}] * 50}',
                '    js.postMessage(js.JSON.parse(json.dumps(packet)))',
                'print(0)'
            ].join('\n')
        };
        for (const [label, program] of Object.entries(scenarios)) {
            const page = await browser.newPage();
            try {
                page.setDefaultTimeout(65000);
                await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
                await page.goto(base + '#day/100');
                await page.locator('#submit').waitFor();
                assert.deepEqual(await progress(page), empty);
                await submit(page, label+' control', 'print(0)', false, empty);
                await submit(page, label+' regression', program, false, empty);
                // Stay on the same page to catch stale messages and interpreter state.
                const solution = await page.evaluate(async () => window.programs.answer((await window.offlineStudio.data).days[99]));
                await submit(page, label+' valid follow-up', solution, true, earned);
                await submit(page, label+' wrong retry', 'print(0)', false, earned);
                if (label === 'message') {
                    const rows = await page.evaluate(async () => {
                        const run = code => window.pygroundRunner.run({
                            day:1, code, cases:[{args:[], expected:'clean'}]
                        });
                        // Queue before awaiting either response. A reused interpreter leaks this marker.
                        const [first, second] = await Promise.all([
                            run('import sys\nsys.practice_marker = 1\nprint("set")'),
                            run('import sys\nprint("dirty" if hasattr(sys,"practice_marker") else "clean")')
                        ]);
                        let timeout;
                        try { await run('while True: pass'); }
                        catch (error) { timeout = error.message; }
                        const retry = await run('print("clean")');
                        return [first[0].actual, second[0].actual, timeout, retry[0].passed];
                    });
                    assert.deepEqual(rows.slice(0,2), ["'set'", "'clean'"]);
                    assert.match(rows[2], /time limit/);
                    assert.equal(rows[3], true);
                    console.log('Queued sessions isolated. Successful recovery after timeout.');
                }
            } catch (error) {
                failures.push(label);
                console.error(label, error.message.slice(0,500));
            } finally { await page.close(); }
        }
        assert.deepEqual(failures, []);
    } finally { await browser.close(); server.close(); }
})().catch(error => {console.error(error);process.exitCode=1;server.close()});
