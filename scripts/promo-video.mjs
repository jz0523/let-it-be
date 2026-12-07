// Records a short promo video of the game for social media.
// The game runs inside a phone frame on a "stage" page with captions and tap ripples.
// Frames come from the browser's screencast with their timestamps, so waiting stretches
// can be fast-forwarded and setup moments cut when the video is assembled.
//
// Usage: npm run dev   (in another terminal)
//        node scripts/promo-video.mjs [workDir]
// Output: promo/let-it-be-promo.mp4 (1080x1350, H.264 + AAC)
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const ORIGIN = 'http://localhost:5173';
const root = resolve(import.meta.dirname, '..');
const work = process.argv[2] ?? join(tmpdir(), 'letitbe-promo');
const framesDir = join(work, 'frames');
const outDir = join(root, 'promo');
rmSync(framesDir, { recursive: true, force: true });
mkdirSync(framesDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

const W = 800; // stage size in CSS px; recorded at 1.35x -> 1080 x 1350
const H = 1000;
const DPR = 1.35;
const statements = JSON.parse(readFileSync(join(root, 'content', 'statements.json'), 'utf8')).items;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- stage page ---------------- */

const dataUrl = (file, mime) => `data:${mime};base64,${readFileSync(file).toString('base64')}`;
const font = (pkg, file) => dataUrl(join(root, 'node_modules', '@fontsource-variable', pkg, 'files', file), 'font/woff2');
const icon = readFileSync(join(root, 'public', 'icon.svg'), 'utf8').replace('<svg ', '<svg width="100%" height="100%" ');

const STAGE = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Baloo 2'; font-weight: 400 800; src: url(${font('baloo-2', 'baloo-2-latin-wght-normal.woff2')}) format('woff2'); }
@font-face { font-family: 'Nunito'; font-weight: 200 1000; src: url(${font('nunito', 'nunito-latin-wght-normal.woff2')}) format('woff2'); }
* { box-sizing: border-box; margin: 0; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body {
  font-family: 'Nunito', sans-serif; color: #3b4a3f;
  background:
    radial-gradient(rgb(59 74 63 / 0.06) 1.4px, transparent 1.5px) 0 0 / 22px 22px,
    radial-gradient(36rem 22rem at 92% -6%, rgb(246 205 176 / 0.6), transparent 70%),
    radial-gradient(34rem 22rem at -8% 106%, rgb(211 199 234 / 0.55), transparent 70%),
    #fbf5e6;
}
.display { font-family: 'Baloo 2', sans-serif; font-weight: 700; letter-spacing: -0.01em; line-height: 1.08; }
#cap { position: absolute; left: 40px; right: 40px; top: 0; height: 150px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
#cap .kicker { font-size: 15px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #6e9470; min-height: 20px; margin-bottom: 4px; }
#cap .line { font-size: 40px; text-wrap: balance; }
#cap > div { transition: opacity 260ms ease, transform 420ms cubic-bezier(0.34, 1.4, 0.64, 1); }
#cap.out > div { opacity: 0; transform: translateY(10px); }
#phone {
  position: absolute; left: 50%; top: 152px; width: 400px; height: 810px; transform: translateX(-50%);
  border: 5px solid #3b4a3f; border-radius: 46px; overflow: hidden; background: #fbf5e6;
  box-shadow: 0 8px 0 -1px rgb(59 74 63 / 0.18), 0 34px 60px -30px rgb(59 74 63 / 0.5);
}
#phone iframe { display: block; width: 390px; height: 800px; border: 0; }
#curtain { position: absolute; inset: 0; background: #fbf5e6; opacity: 0; pointer-events: none; transition: opacity 240ms ease; }
#curtain.on { opacity: 1; }
#fx { position: absolute; inset: 0; pointer-events: none; }
.ripple { position: absolute; width: 56px; height: 56px; margin: -28px 0 0 -28px; border-radius: 50%;
  border: 4px solid rgb(59 74 63 / 0.75); background: rgb(255 253 247 / 0.35); animation: ripple 620ms ease-out forwards; }
@keyframes ripple { 0% { transform: scale(0.35); opacity: 1; } 100% { transform: scale(1.35); opacity: 0; } }
#finger { position: absolute; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%;
  background: rgb(59 74 63 / 0.32); border: 3px solid rgb(255 253 247 / 0.9); opacity: 0; transition: opacity 160ms ease; }
#finger.on { opacity: 1; }
.card { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
  text-align: center; padding: 0 60px; opacity: 0; transition: opacity 380ms ease; pointer-events: none;
  background:
    radial-gradient(rgb(59 74 63 / 0.06) 1.4px, transparent 1.5px) 0 0 / 22px 22px,
    radial-gradient(36rem 22rem at 92% -6%, rgb(246 205 176 / 0.6), transparent 70%),
    radial-gradient(34rem 22rem at -8% 106%, rgb(211 199 234 / 0.55), transparent 70%),
    #fbf5e6; }
.card.on { opacity: 1; }
.card .logo { width: 132px; height: 132px; transform: scale(0.8); transition: transform 700ms cubic-bezier(0.34, 1.5, 0.64, 1); }
.card.on .logo { transform: scale(1); }
.card h1 { font-size: 92px; }
.card p.tag { font-size: 30px; font-weight: 700; color: #5a685b; line-height: 1.3; max-width: 600px; }
.card p.small { font-size: 19px; font-weight: 700; color: #6e7a6f; }
.pill { margin-top: 10px; padding: 14px 30px; border: 4px solid #3b4a3f; border-radius: 999px; background: #b7ceac;
  font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 34px; box-shadow: 0 6px 0 -1px rgb(59 74 63 / 0.2); }
.chips { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.chips span { padding: 6px 16px; border: 3px solid #3b4a3f; border-radius: 999px; background: #fffdf7; font-weight: 800; font-size: 19px; }
</style></head><body>
<div id="cap"><div class="kicker" id="kicker"></div><div class="line display" id="line"></div></div>
<div id="phone"><iframe id="game" src="/"></iframe><div id="curtain"></div></div>
<div id="fx"><div id="finger"></div></div>

<div class="card" id="title">
  <div class="logo">${icon}</div>
  <h1 class="display">Let It Be</h1>
  <p class="tag">A tiny daily game about leaving the what-ifs alone.</p>
  <p class="small">Four mini-games built on ideas from OCD therapy (ERP)</p>
</div>

<div class="card" id="end">
  <div class="logo">${icon}</div>
  <h1 class="display">Let It Be</h1>
  <div class="chips"><span>Free</span><span>In your browser</span><span>No account</span><span>Data stays on your device</span></div>
  <div class="pill">jz0523.github.io/let-it-be</div>
  <p class="small" style="margin-top:8px">A practice game, not treatment.</p>
</div>

<script>
  const cap = document.getElementById('cap');
  window.stage = {
    caption(line, kicker = '') {
      cap.classList.add('out');
      setTimeout(() => {
        document.getElementById('line').textContent = line;
        document.getElementById('kicker').textContent = kicker;
        cap.classList.remove('out');
      }, 200);
    },
    curtain(on) { document.getElementById('curtain').classList.toggle('on', on); },
    card(id, on) { document.getElementById(id).classList.toggle('on', on); },
    tap(x, y) {
      const r = document.createElement('div');
      r.className = 'ripple';
      r.style.left = x + 'px';
      r.style.top = y + 'px';
      document.getElementById('fx').appendChild(r);
      setTimeout(() => r.remove(), 700);
    },
    finger(x, y, on) {
      const f = document.getElementById('finger');
      if (x != null) { f.style.left = x + 'px'; f.style.top = y + 'px'; }
      f.classList.toggle('on', on);
    },
  };
</script></body></html>`;

/* ---------------- recording ---------------- */

const frames = [];
const marks = []; // { t, speed } ; speed 0 means "cut"
const now = () => Date.now() / 1000;
const speed = (v) => marks.push({ t: now(), speed: v });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
await ctx.route(`${ORIGIN}/__stage`, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: STAGE }));
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('  page error:', String(e)));
await page.goto(`${ORIGIN}/__stage`);
const game = await (await page.$('#game')).contentFrame();
await game.waitForFunction(() => window.__letitbe);
await page.evaluate(() => document.fonts.ready);

const stage = (fn, ...args) => page.evaluate(([name, a]) => window.stage[name](...a), [fn, args]);
const store = (fn, arg) =>
  game.evaluate(
    ([f, a]) => new Function('s', 'ui', 'a', `return (${f})(s, ui, a)`)(window.__letitbe.useStore, window.__letitbe.useUi, a),
    [fn.toString(), arg],
  );
const btn = (name, exact = false) => game.getByRole('button', { name, exact }).or(game.getByRole('radio', { name, exact })).first();

/** Tap with a visible finger and ripple. `force` skips waiting for a moving target to settle. */
async function tapOn(locator, hold = 160, force = false) {
  if (!force) {
    await locator.scrollIntoViewIfNeeded();
    await sleep(120);
  }
  const b = await locator.boundingBox();
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  await stage('finger', x, y, true);
  await stage('tap', x, y);
  await sleep(hold);
  await locator.click({ force });
  await sleep(140);
  await stage('finger', null, null, false);
}

async function tapAt(x, y) {
  await stage('finger', x, y, true);
  await stage('tap', x, y);
  await sleep(160);
  await page.mouse.click(x, y);
  await sleep(140);
  await stage('finger', null, null, false);
}

async function drag(locator, dy, steps, stepMs) {
  const b = await locator.boundingBox();
  const x = b.x + b.width / 2;
  let y = b.y + b.height / 2;
  await stage('finger', x, y, true);
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= steps; i++) {
    const yy = y + (dy * i) / steps;
    await page.mouse.move(x, yy);
    await stage('finger', x, yy, true);
    await sleep(stepMs);
  }
  await page.mouse.up();
  await stage('finger', null, null, false);
}

/** Hide the phone, cut the setup out of the video, then show the new scene. */
async function scene(setup) {
  await stage('curtain', true);
  await sleep(300);
  speed(0);
  await setup();
  await sleep(500);
  speed(1);
  await stage('curtain', false);
  await sleep(300);
}

async function resetTo(state) {
  await game.evaluate(() => localStorage.clear());
  await game.goto(`${ORIGIN}/`);
  await game.waitForFunction(() => window.__letitbe);
  await store((s, ui, a) => {
    const seen = { oneRead: true, sealedBox: true, thoughtSorter: true, letItSit: true };
    s.setState({ seenTutorials: seen, ...a, profile: { ...s.getState().profile, practiceTime: '07:30', sprouts: a.sprouts ?? 0 } });
  }, state);
  await sleep(400);
}

async function solo(id, level) {
  await store((s, ui, a) => {
    ui.getState().go('home');
    s.getState().devSetLevels(a.level);
    ui.getState().playSolo(a.id);
  }, { id, level });
  await sleep(600);
}

// Start capturing.
const cdp = await ctx.newCDPSession(page);
let n = 0;
cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
  const file = join(framesDir, `f${String(++n).padStart(5, '0')}.jpg`);
  writeFileSync(file, Buffer.from(data, 'base64'));
  frames.push({ t: metadata.timestamp ?? now(), file });
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});

// Scene 1 is prepared before recording starts, so the video opens on it.
await resetTo({ onboarded: false, onboardingStep: 1 });
await page.evaluate(() => {
  window.stage.caption('Ever get stuck on a “what if…?”');
});
await sleep(600);
speed(1);
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: Math.round(W * DPR), maxHeight: Math.round(H * DPR), everyNthFrame: 1 });
const t0 = now();

console.log('scene: meet the Whatif');
await sleep(1500);
await stage('caption', 'Tap it, and it gets louder.');
await sleep(700);
await tapOn(btn('A Whatif'));
await sleep(650);
await tapOn(btn('A Whatif'));
await sleep(1100);
await stage('caption', 'Leave it alone…');
await sleep(400);
speed(4);
await game.getByText('It dozed off', { exact: false }).or(game.getByText('You left it alone', { exact: false })).waitFor({ timeout: 15000 });
speed(1);
await stage('caption', '…and it dozes off.');
await sleep(1600);

console.log('scene: title');
await stage('card', 'title', true);
await sleep(2000);
await scene(async () => {
  await resetTo({ onboarded: true, onboardingStep: 5, sprouts: 30 });
  await solo('oneRead', 2);
  await btn('Show the first card').click();
  await sleep(200);
});
await stage('card', 'title', false);

console.log('scene: one read');
await stage('caption', 'Read it once. Then it’s gone.', 'One Read');
await sleep(1400);
speed(4);
await btn('Next').waitFor({ timeout: 12000 });
speed(1);
await sleep(500);
await tapOn(btn('Next'));
await sleep(900);

console.log('scene: sealed box');
await scene(async () => {
  await solo('sealedBox', 2);
  await btn('Show the first list').click();
  await sleep(300);
});
await stage('caption', 'Pack the box from memory.', 'Sealed Box');
const items = (await game.locator('ul li').allTextContents()).map((s) => s.trim());
await sleep(1100);
speed(4);
await game.getByText('Tap what goes in the box').waitFor({ timeout: 15000 });
speed(1);
await sleep(400);
for (const item of items) {
  await tapOn(btn(item, true), 120);
  await sleep(220);
}
await sleep(300);
await tapOn(btn('Seal the box'));
await stage('caption', 'Then don’t peek.', 'Sealed Box');
await sleep(1100);
speed(4.5);
await btn('Next box').waitFor({ timeout: 20000 });
speed(1);
await stage('caption', 'Most boxes are never opened.', 'Sealed Box');
await sleep(1700);

console.log('scene: thought sorter');
await scene(async () => {
  await solo('thoughtSorter', 2);
  await btn('Show the first leaf').click();
  await sleep(700);
});
const shown = new Set();
for (let i = 0; i < 3 && shown.size < 2; i++) {
  const leaf = game.locator('.cursor-grab').first();
  const text = (await leaf.locator('p').textContent()).trim();
  const keep = statements.find((s) => s.text === text)?.keep !== false;
  if (shown.has(keep) && i < 2) {
    // Same kind again: sort it quietly with the matching button, off camera.
    speed(0);
    await btn(keep ? 'Keep' : 'Let go').click();
    await sleep(900);
    speed(1);
    continue;
  }
  shown.add(keep);
  await stage(
    'caption',
    keep ? 'Keep thoughts that leave room for doubt.' : 'Let go of ones that demand certainty.',
    'Thought Sorter',
  );
  await sleep(1100);
  await drag(leaf, keep ? 150 : -170, keep ? 12 : 6, keep ? 28 : 16);
  await sleep(1000);
}

console.log('scene: let it sit');
await scene(async () => {
  await solo('letItSit', 3);
  await btn('Pick up the watering can').click();
  await sleep(200);
});
await stage('caption', 'Water the plants. Whatifs show up.', 'Let It Sit');
const sitStart = Date.now();
speed(2.2);
for (const pot of [1, 2, 3]) {
  await tapOn(btn(`Pot ${pot}`), 120);
  await sleep(350);
}
await sleep(Math.max(0, 3600 - (Date.now() - sitStart)));
speed(1);
await stage('caption', 'Tap one, and it brings a friend.', 'Let It Sit');
await sleep(500);
await tapOn(game.getByRole('button', { name: 'A Whatif' }).last(), 120, true);
await sleep(1400);
await stage('caption', 'Leave them be, and they doze off.', 'Let It Sit');
await sleep(400);
speed(4.5);
for (const pot of [4, 5, 1, 2, 3, 4]) {
  await tapOn(btn(`Pot ${pot}`), 100);
  await sleep(900);
}
await game
  .waitForFunction(() => document.querySelectorAll('[aria-label="A Whatif"]').length >= 2, null, { timeout: 4000 })
  .catch(() => {});
await sleep(Math.max(0, 16500 - (Date.now() - sitStart)));
speed(1);
await sleep(1100);

console.log('scene: urge mode');
await scene(async () => {
  await store((s, ui) => {
    s.getState().devSetLevels(1);
    s.setState({ profile: { ...s.getState().profile, sprouts: 60 } });
    ui.getState().go('home');
  });
  await sleep(300);
});
await stage('caption', 'When a real urge hits…', 'A Whatif showed up');
await sleep(800);
await tapOn(btn('A Whatif showed up'));
await sleep(900);
await stage('caption', '…rate it, and pick a wait.', 'A Whatif showed up');
const slider = game.getByRole('slider');
await slider.scrollIntoViewIfNeeded();
await sleep(500);
const sb = await slider.boundingBox();
await tapAt(sb.x + sb.width * 0.7, sb.y + sb.height / 2);
await sleep(500);
await tapOn(btn('Check', true));
await sleep(300);
await tapOn(btn('15 min'));
await sleep(400);
await tapOn(btn('Start the wait'));
await stage('caption', 'Then put the phone down.', 'A Whatif showed up');
await sleep(2000);

console.log('scene: garden');
await scene(async () => {
  await store((s, ui) => {
    s.setState({ urges: [], profile: { ...s.getState().profile, sprouts: 0 } });
    ui.getState().go('home');
  });
  await sleep(300);
});
await stage('caption', 'Practice grows your garden.', 'The garden');
await sleep(900);
await game.evaluate(
  () =>
    new Promise((done) => {
      const s = window.__letitbe.useStore;
      let v = 0;
      const id = setInterval(() => {
        v += 6;
        s.setState({ profile: { ...s.getState().profile, sprouts: Math.min(v, 220) } });
        if (v >= 220) {
          clearInterval(id);
          done();
        }
      }, 70);
    }),
);
await sleep(500);
await stage('caption', 'No streaks. Nothing wilts.', 'The garden');
await sleep(1800);

console.log('scene: end card');
await stage('card', 'end', true);
await sleep(3800);
const tEnd = now();
await cdp.send('Page.stopScreencast');
await sleep(300);
await browser.close();

/* ---------------- assembly ---------------- */

frames.sort((a, b) => a.t - b.t);
const clockSkew = tEnd - frames[frames.length - 1].t; // screencast stamps vs our clock, roughly
console.log(`captured ${frames.length} frames over ${(tEnd - t0).toFixed(1)} s (${(frames.length / (tEnd - t0)).toFixed(1)} fps); last-frame gap ${clockSkew.toFixed(2)} s`);

// Shift marks onto the screencast clock using the first frame as the anchor.
const offset = frames[0].t - t0;
const segs = marks.map((m) => ({ t: m.t + offset, speed: m.speed })).sort((a, b) => a.t - b.t);
const speedAt = (t) => {
  let v = 1;
  for (const s of segs) if (s.t <= t) v = s.speed;
  return v;
};
const outDur = (a, b) => {
  const cuts = [a, ...segs.map((s) => s.t).filter((t) => t > a && t < b), b];
  let d = 0;
  for (let i = 0; i < cuts.length - 1; i++) {
    const v = speedAt(cuts[i]);
    if (v > 0) d += (cuts[i + 1] - cuts[i]) / v;
  }
  return d;
};

const end = tEnd + offset;
const lines = [];
let total = 0;
for (let i = 0; i < frames.length; i++) {
  const a = frames[i].t;
  const b = i + 1 < frames.length ? frames[i + 1].t : end;
  const d = outDur(a, b);
  if (d <= 0.0005) continue;
  lines.push(`file '${frames[i].file.replace(/\\/g, '/')}'`, `duration ${d.toFixed(5)}`);
  total += d;
}
lines.push(lines[lines.length - 2]); // the concat demuxer needs the last file repeated
writeFileSync(join(work, 'frames.txt'), lines.join('\n'));
console.log(`video length ${total.toFixed(1)} s`);

// A soft open chord, like the game's ambient sound, faded in and out.
const pad = join(work, 'pad.m4a');
const voice = (f, rate, phase, gain = 1) => `${gain}*sin(2*PI*${f}*t)*(0.55+0.45*sin(2*PI*${rate}*t+${phase}))`;
const expr = `0.055*(${[voice(196, 0.05, 0), voice(246.94, 0.073, 1), voice(293.66, 0.061, 2), voice(392, 0.083, 3, 0.6)].join('+')})`;
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-f', 'lavfi', '-i', `aevalsrc='${expr}':s=48000:d=${(total + 0.5).toFixed(2)}`,
  '-af', `lowpass=f=1500,afade=t=in:d=1.5,afade=t=out:st=${(total - 2.5).toFixed(2)}:d=2.5,volume=1.5`,
  '-ac', '2', '-c:a', 'aac', '-b:a', '160k', pad,
]);

const out = join(outDir, 'let-it-be-promo.mp4');
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-f', 'concat', '-safe', '0', '-i', join(work, 'frames.txt'),
  '-i', pad,
  // Screencast frames are full-range JPEGs; convert to the standard video range players expect.
  '-vf', 'fps=30,scale=1080:1350:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-level', '4.1',
  '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-c:a', 'copy', '-shortest', '-movflags', '+faststart',
  out,
]);
console.log(`done: ${out}`);
