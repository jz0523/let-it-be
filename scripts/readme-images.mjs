// Builds the images used in README.md.
// 1. Drives the dev server in Edge and captures selected screens at phone and desktop size.
// 2. Lays them out into composite images drawn in the game's own fonts and colours.
//
// Usage: npm run dev   (in another terminal)
//        node scripts/readme-images.mjs [rawDir]
// Output: docs/images/*.png
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const URL = 'http://localhost:5173/';
const root = resolve(import.meta.dirname, '..');
const outDir = join(root, 'docs', 'images');
const rawDir = process.argv[2] ?? join(tmpdir(), 'letitbe-readme-raw');
mkdirSync(outDir, { recursive: true });
mkdirSync(rawDir, { recursive: true });

const copy = JSON.parse(readFileSync(join(root, 'content', 'copy.json'), 'utf8'));
const statements = JSON.parse(readFileSync(join(root, 'content', 'statements.json'), 'utf8')).items;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const DESKTOP = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 };

/** A month of plausible history so the garden and charts have something to show. */
function seedData() {
  const day = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    const p = (x) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };
  const sessions = [];
  for (let i = 40; i >= 1; i--) {
    if (i % 5 === 0) continue;
    const even = sessions.length % 2 === 0;
    sessions.push({
      date: day(i),
      effortRating: 1 + (i % 5),
      games: even
        ? [
            { id: 'oneRead', level: 2, rounds: 8, carriedOn: 8 },
            { id: 'sealedBox', level: 2, rounds: 4, carriedOn: 2 + (i % 3) },
          ]
        : [
            { id: 'thoughtSorter', level: 2, rounds: 10, carriedOn: 10 },
            { id: 'letItSit', level: 2, rounds: 4, carriedOn: 2 + (i % 3), whatifTaps: i % 4 },
          ],
    });
  }
  const urges = [];
  for (let i = 12; i >= 1; i--) {
    const start = Date.now() - i * 86_400_000;
    urges.push({
      startedAt: new Date(start).toISOString(),
      endsAt: new Date(start + 600_000).toISOString(),
      delayMinutes: 10,
      urgeType: ['check', 'reread', 'ask'][i % 3],
      ratingBefore: 5 + (i % 5),
      ratingAfter: 2 + ((i * 3) % 7),
      actedOn: ['no', 'partly', 'yes', 'no'][i % 4],
    });
  }
  const checkins = [38, 41, 36, 33, 35].map((total, k) => ({ date: day(30 - k * 7), answers: Array(18).fill(2), total }));
  return { sessions, urges, checkins };
}

async function open(browser, options) {
  const ctx = await browser.newContext(options);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('  page error:', String(e)));
  const store = (fn, arg) =>
    page.evaluate(
      ([f, a]) => new Function('s', 'ui', 'a', `return (${f})(s, ui, a)`)(window.__letitbe.useStore, window.__letitbe.useUi, a),
      [fn.toString(), arg],
    );
  const fresh = async () => {
    await page.goto(URL);
    await page.evaluate(() => localStorage.clear());
    await page.goto(URL);
    await page.waitForFunction(() => window.__letitbe);
  };
  const ready = async (sprouts, extra = {}) => {
    await fresh();
    await store(
      (s, ui, a) => {
        const seen = { oneRead: true, sealedBox: true, thoughtSorter: true, letItSit: true };
        s.setState({
          onboarded: true,
          onboardingStep: 5,
          seenTutorials: seen,
          ...a.extra,
          profile: { ...s.getState().profile, practiceTime: '07:30', sprouts: a.sprouts },
        });
      },
      { sprouts, extra },
    );
    await sleep(800);
  };
  const solo = async (id, level) => {
    await ready(20);
    await store((s, ui, a) => {
      s.getState().devSetLevels(a.level);
      ui.getState().playSolo(a.id);
    }, { id, level });
    await sleep(800);
  };
  const click = (name) =>
    page.getByRole('button', { name, exact: false }).or(page.getByRole('radio', { name, exact: false })).first().click();
  const shot = async (name) => {
    await page.screenshot({ path: join(rawDir, `${name}.png`) });
    console.log(`  captured ${name}`);
  };
  return { ctx, page, store, fresh, ready, solo, click, shot };
}

/** Let It Sit, timed so one Whatif sleeps, one is poked and grown, and a newcomer has arrived. */
async function letItSitScene(p) {
  await p.solo('letItSit', 3);
  await p.click('Pick up the watering can');
  const start = Date.now();
  await sleep(4200);
  for (const n of [1, 2, 3, 4, 5, 1, 2, 3]) {
    await p.click(`Pot ${n}`);
    await sleep(320);
  }
  await sleep(Math.max(0, 16_000 - (Date.now() - start)));
  await p.page.getByRole('button', { name: 'A Whatif' }).last().click();
  await sleep(1300);
}

async function capture() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const seed = seedData();

  console.log('phone');
  const p = await open(browser, PHONE);

  await p.ready(185, seed);
  await p.shot('home');

  await p.fresh();
  await sleep(700);
  await p.click('I understand');
  await sleep(900);
  await p.click('A Whatif');
  await sleep(500);
  await p.click('A Whatif');
  await sleep(1200);
  await p.shot('demo-loud');

  await p.solo('oneRead', 2);
  await p.click('Show the first card');
  await sleep(1200);
  await p.shot('one-read');

  await p.solo('sealedBox', 2);
  await p.click('Show the first list');
  await p.page.getByText('Tap what goes in the box').waitFor({ timeout: 15_000 });
  await sleep(600);
  for (let k = 0; k < 3; k++) {
    await p.page.locator('button.chip:not([disabled])').first().click();
    await sleep(450);
  }
  await p.click('Seal the box');
  await sleep(2600);
  await p.shot('sealed-box');

  // Sort the first leaf the intended way, so Moss's line is the plain "Done. Next one."
  await p.solo('thoughtSorter', 2);
  await p.click('Show the first leaf');
  await sleep(1000);
  const first = (await p.page.locator('.cursor-grab p').first().textContent()).trim();
  const entry = statements.find((s) => s.text === first);
  await p.click(entry?.keep === false ? 'Let go' : 'Keep');
  await sleep(1100);
  await p.shot('thought-sorter');

  await letItSitScene(p);
  await p.shot('let-it-sit');

  await p.ready(40);
  await p.click('Guide');
  await sleep(1000);
  await p.shot('guide');
  await p.store((s, ui) => ui.getState().openTutorial('letItSit'));
  await sleep(900);
  await p.click('Next');
  await sleep(3000);
  await p.shot('tutorial');

  await p.ready(40);
  await p.click('A Whatif showed up');
  await sleep(900);
  await p.page.getByRole('slider').fill('6');
  await p.click('Check');
  await p.click('15 min');
  await sleep(500);
  await p.shot('urge-setup');
  await p.click('Start the wait');
  await sleep(2200);
  await p.shot('urge-timer');

  await p.ready(96, seed);
  await p.click('Progress');
  await sleep(1000);
  await p.shot('progress');
  await p.ctx.close();

  console.log('desktop');
  const d = await open(browser, DESKTOP);
  await d.ready(185, seed);
  await d.shot('desktop-home');
  await letItSitScene(d);
  await d.shot('desktop-let-it-sit');
  await d.ctx.close();

  await browser.close();
}

/* ---------------- composition ---------------- */

const dataUrl = (file, mime) => `data:${mime};base64,${readFileSync(file).toString('base64')}`;
const raw = (name) => dataUrl(join(rawDir, `${name}.png`), 'image/png');
const font = (pkg, file) => dataUrl(join(root, 'node_modules', '@fontsource-variable', pkg, 'files', file), 'font/woff2');
const icon = readFileSync(join(root, 'public', 'icon.svg'), 'utf8');

const BASE_CSS = `
@font-face { font-family: 'Baloo 2'; font-weight: 400 800; src: url(${font('baloo-2', 'baloo-2-latin-wght-normal.woff2')}) format('woff2'); }
@font-face { font-family: 'Nunito'; font-weight: 200 1000; src: url(${font('nunito', 'nunito-latin-wght-normal.woff2')}) format('woff2'); }
* { box-sizing: border-box; margin: 0; }
body { font-family: 'Nunito', sans-serif; color: #3b4a3f; }
#canvas {
  position: relative; overflow: hidden;
  background:
    radial-gradient(48rem 26rem at 88% -8%, rgb(246 205 176 / 0.55), transparent 70%),
    radial-gradient(44rem 26rem at -6% 108%, rgb(211 199 234 / 0.5), transparent 70%),
    #fbf5e6;
}
.display { font-family: 'Baloo 2', sans-serif; font-weight: 700; letter-spacing: -0.01em; line-height: 1.05; }
.phone {
  flex: none; border: 4px solid #3b4a3f; border-radius: 38px; overflow: hidden; background: #fbf5e6;
  box-shadow: 0 7px 0 -1px rgb(59 74 63 / 0.18), 0 30px 50px -26px rgb(59 74 63 / 0.45);
}
.phone img { display: block; width: 100%; height: auto; }
.label { text-align: center; }
.label h3 { font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 30px; line-height: 1.1; }
.label p { margin-top: 6px; font-size: 19px; font-weight: 600; color: #5a685b; line-height: 1.3; }
.window {
  flex: none; border: 4px solid #3b4a3f; border-radius: 26px; overflow: hidden; background: #fffdf7;
  box-shadow: 0 7px 0 -1px rgb(59 74 63 / 0.18), 0 30px 50px -26px rgb(59 74 63 / 0.45);
}
.window .bar { height: 38px; display: flex; align-items: center; gap: 9px; padding: 0 16px; border-bottom: 3px solid #3b4a3f; background: #f3e9d2; }
.window .bar i { width: 13px; height: 13px; border-radius: 50%; border: 2.5px solid #3b4a3f; background: #fffdf7; }
.window .bar span { margin-left: 12px; flex: 1; height: 20px; border-radius: 10px; background: #fffdf7; border: 2px solid rgb(59 74 63 / 0.25);
  font-size: 12px; font-weight: 700; color: #5a685b; display: flex; align-items: center; padding-left: 10px; }
.window img { display: block; width: 100%; height: auto; }
`;

const phone = (name, width, extra = '') => `<div class="phone" style="width:${width}px;${extra}"><img src="${raw(name)}" alt=""></div>`;

async function compose(browser, name, width, height, body) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1.25 });
  await page.setContent(
    `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body><div id="canvas" style="width:${width}px;height:${height}px">${body}</div></body></html>`,
  );
  await page.evaluate(() => document.fonts.ready);
  await sleep(200);
  await page.locator('#canvas').screenshot({ path: join(outDir, `${name}.png`) });
  await page.close();
  console.log(`  composed ${name}.png`);
}

async function composeAll() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  // Hero: title, tagline, five phones with the garden in the middle.
  await compose(
    browser,
    'hero',
    1600,
    890,
    `
    <div style="position:absolute;inset:0;background-image:radial-gradient(rgb(59 74 63 / 0.06) 1.4px, transparent 1.5px);background-size:24px 24px"></div>
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;padding-top:44px">
      <div style="display:flex;align-items:center;gap:20px">
        <div style="width:78px;height:78px">${icon.replace('<svg ', '<svg width="78" height="78" ')}</div>
        <h1 class="display" style="font-size:92px">Let It Be</h1>
      </div>
      <p style="margin-top:10px;font-size:27px;font-weight:700;color:#5a685b">A small daily practice in carrying on while the worry is still there.</p>
    </div>
    <div style="position:absolute;left:0;right:0;top:232px;display:flex;justify-content:center;align-items:flex-start;gap:34px">
      ${phone('demo-loud', 236, 'margin-top:70px;transform:rotate(-3deg)')}
      ${phone('thought-sorter', 254, 'margin-top:30px')}
      ${phone('home', 296, '')}
      ${phone('let-it-sit', 254, 'margin-top:30px')}
      ${phone('urge-timer', 236, 'margin-top:70px;transform:rotate(3deg)')}
    </div>`,
  );

  // The four games with what each one practises.
  const games = [
    ['one-read', 'oneRead'],
    ['sealed-box', 'sealedBox'],
    ['thought-sorter', 'thoughtSorter'],
    ['let-it-sit', 'letItSit'],
  ];
  await compose(
    browser,
    'games',
    1600,
    860,
    `<div style="display:flex;justify-content:center;gap:48px;padding-top:54px">
      ${games
        .map(
          ([shotName, id]) => `<div style="width:316px;display:flex;flex-direction:column;align-items:center;gap:26px">
            ${phone(shotName, 300)}
            <div class="label"><h3>${copy.games[id].name}</h3><p>${copy.guide.games[id].practises}</p></div>
          </div>`,
        )
        .join('')}
    </div>`,
  );

  // Guidance and support screens.
  const support = [
    ['guide', 'Guide', 'What it is for, in plain words'],
    ['tutorial', 'How to play', 'A short demo before each game'],
    ['urge-setup', 'A Whatif showed up', 'For a real urge, in the moment'],
    ['urge-timer', 'The wait', 'Nothing to do here but leave'],
    ['progress', 'Progress', 'Practice and symptoms, kept apart'],
  ];
  await compose(
    browser,
    'support',
    1600,
    760,
    `<div style="display:flex;justify-content:center;gap:34px;padding-top:52px">
      ${support
        .map(
          ([shotName, title, line]) => `<div style="width:270px;display:flex;flex-direction:column;align-items:center;gap:24px">
            ${phone(shotName, 262)}
            <div class="label"><h3 style="font-size:26px">${title}</h3><p style="font-size:17px">${line}</p></div>
          </div>`,
        )
        .join('')}
    </div>`,
  );

  // Desktop: the same game, laid out for a wide screen.
  const win = (name, caption) => `<div style="display:flex;flex-direction:column;align-items:center;gap:22px">
      <div class="window" style="width:720px"><div class="bar"><i></i><i></i><i></i><span>jz0523.github.io/let-it-be</span></div><img src="${raw(name)}" alt=""></div>
      <div class="label"><h3 style="font-size:26px">${caption}</h3></div>
    </div>`;
  await compose(
    browser,
    'desktop',
    1600,
    640,
    `<div style="display:flex;justify-content:center;gap:52px;padding-top:50px">
      ${win('desktop-home', 'The garden on a wide screen')}
      ${win('desktop-let-it-sit', 'Let It Sit on a wide screen')}
    </div>`,
  );

  await browser.close();
}

if (!process.argv.includes('--compose-only')) await capture();
await composeAll();
console.log(`done: ${outDir}`);
