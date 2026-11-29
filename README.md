<p align="center">
  <a href="https://jz0523.github.io/let-it-be/">
    <img src="docs/images/hero.png" alt="Let It Be: five phone screens. A worried purple Whatif creature shouting 'What if...?', a Thought Sorter leaf, the home garden full of flowers, the Let It Sit watering game with Whatifs nearby, and the dark Urge Mode timer." width="100%">
  </a>
</p>

<p align="center">
  <a href="https://jz0523.github.io/let-it-be/"><img alt="Play in your browser" src="https://img.shields.io/badge/play-in_your_browser-b7ceac?style=for-the-badge&labelColor=3b4a3f"></a>
  <a href="https://github.com/jz0523/let-it-be/actions/workflows/deploy.yml"><img alt="Deploy status" src="https://img.shields.io/github/actions/workflow/status/jz0523/let-it-be/deploy.yml?branch=main&style=for-the-badge&label=deploy&labelColor=3b4a3f&color=d3c7ea"></a>
  <img alt="No accounts, no tracking" src="https://img.shields.io/badge/data-stays_on_your_device-f6cdb0?style=for-the-badge&labelColor=3b4a3f">
</p>

<p align="center">
  <b>A cute, chibi-style web game that turns OCD self-help exercises into a few minutes of practice a day.</b><br>
  You don't learn to feel calm on demand. You practise carrying on while a worry is still there.
</p>

---

> [!IMPORTANT]
> **Let It Be is a practice game, not treatment.** It cannot diagnose anything and has not been tested in a study.
> If worries or rituals take up more than an hour a day or get in the way of your life, a therapist trained in ERP can help:
> [IOCDF therapist directory](https://iocdf.org/find-help/). In a crisis in the US, call or text **988**.

## The idea

Intrusive thoughts show up in the game as **Whatifs**: small, fuzzy, slightly anxious creatures holding a speech bubble that starts with *"What if...?"* They are not villains. They are persistent and harmless, and the whole game is about leaving them alone.

| | | |
| :---: | :---: | :---: |
| **1. A Whatif shows up** | **2. Answering makes it louder** | **3. Leaving it alone is the practice** |
| A worry arrives as a question.<br>*What if you got it wrong?* | Checking, rereading or asking quiets it briefly. Then it asks again. | You carry on with the question still open. That is the skill. |

Tap a Whatif, argue with it, or check on it, and it grows and brings a friend. Leave it be and keep working, and it sits down, yawns and dozes off. It always comes back another day, and that is expected.

Version 1 is for **checking, rereading, reassurance-seeking and health-worry** patterns.

## Four games, four habits

<p align="center">
  <img src="docs/images/games.png" alt="The four mini-games on phone screens: One Read shows a sentence card; Sealed Box shows a parcel cart on a path with a Whatif asking 'What if you forgot one?' and a Peek inside button; Thought Sorter shows a statement on a leaf between Let go and Keep; Let It Sit shows five flower pots with Whatifs popping up around them." width="100%">
</p>

| Game | You do | It practises | Sprouts come from |
| --- | --- | --- | --- |
| **One Read** | Read a sentence once. The card flips away for good. | Moving on without rereading. | Every card you pass. Wrong answers cost nothing, and half the answers are never marked. |
| **Sealed Box** | Pack a box from memory, seal it, send it off. *Peek inside* stays on screen the whole way. | Not checking while unsure. | Every box delivered unopened. Most boxes are never opened, so you never learn if you packed it right. |
| **Thought Sorter** | Pull a thought down to keep it, or flick it up to let it drift off. | Treating a worry as a thought, with room for doubt. | Every leaf sorted, in either direction. |
| **Let It Sit** | Water the glowing pot while Whatifs pop up around the garden. | Staying with the task, not the worry. | Every Whatif that falls asleep untouched. |

Each game has five levels. A level rises after three sessions in which you carried on in at least 70% of rounds. Levels never drop on their own, and you can lower one by hand at any time.

## A day with Let It Be

- **Daily practice.** Two games, about four minutes, at a time you choose. Then it locks with *"That's today's practice. See you tomorrow."*
- **A Whatif showed up.** For a real urge to check, reread, search or ask, in the moment. Rate the discomfort, pick a wait of 5 to 30 minutes, and put the phone down. When the timer ends, rate it again and log whether you acted on it. All three answers count the same.
- **The garden.** Sprouts grow flowers, bunting, a birdhouse and more. Nothing can wilt, nothing is lost, and the garden is never finished.
- **Weekly check-in.** Eighteen questions once a week, shown as a plain line chart with no colour coding and no "good" or "bad".

<p align="center">
  <img src="docs/images/support.png" alt="Five supporting screens: the How it works guide, a How to play tutorial for Let It Sit, the Urge Mode setup with a discomfort slider and wait picker, the dark timer screen reading 'It can stay. Go back to what you were doing.', and the Progress charts." width="100%">
</p>

New players get a short **How it works** screen during onboarding, a **Guide** in the garden, and a three-step animated **How to play** before each game's first round. Every tutorial ends with one line on why the game exists.

## Built so the game can't become a new ritual

The obvious game-design defaults (streaks, perfect scores, encouraging feedback, a replay button) would turn practice into another compulsion. These eight rules override everything else, and the code enforces them.

| Rule | How the game keeps it |
| --- | --- |
| **Never reassure** | No character says the feared thing is false or that you're fine. `npm run check:content` blocks a deploy on words like *safe*, *fine*, *definitely* or *100%*. |
| **Reward carrying on, not relief** | Sprouts come from continuing. Never from accuracy, speed, or a lower discomfort rating. |
| **No streaks** | Progress only adds up. Missed days are never mentioned. |
| **Daily cap** | One session per calendar day, then it locks. Games can't be replayed for more Sprouts. |
| **Deliberate imperfection** | Some results are never revealed. There is no 100% and no perfect score. |
| **No undo, no review** | Cards don't come back, there is no back button inside a game, and a reload resumes mid-round instead of starting over. |
| **Urge Mode is not entertainment** | It holds nothing to do but rate, set a timer and leave. One timer at a time, with a 10-minute gap after each. |
| **Scheduled over reactive** | The garden leads with daily practice. Urge Mode is one tap away but visually secondary. |

The full reasoning, with the clinical principles behind each mechanic (ERP, inhibitory learning, tolerance of uncertainty, defusion), is in the [design doc](Let%20It%20Be%20%E2%80%94%20Practice%20Game%20Design%20Doc.md).

## On your phone or your desktop

<p align="center">
  <img src="docs/images/desktop.png" alt="Two browser windows: the home garden laid out in two columns on a wide screen, and Let It Sit inside a framed landscape board." width="100%">
</p>

Responsive from a 360px phone to a wide monitor, with touch and mouse both working for drag gestures. It respects `prefers-reduced-motion`, uses a pastel palette checked against WCAG AA contrast, and can be installed to a home screen to work offline.

## Your data stays with you

- **No accounts, no server, no analytics.** After the page loads, the game makes no network requests.
- Everything lives in your browser's local storage. Nothing is typed in free text anywhere.
- **Settings → Your data** exports everything as JSON or CSV, or deletes it all.

## Run it locally

Requires Node 22.

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # type-check, then build to dist/
npm run check:content  # content counts and copy rules
```

Dev builds add a **Developer tools** box at the bottom of Settings: jump the clock a day or a week, unlock today's practice, end a running timer, open any game on its own, set levels, replay tutorials. None of it ships in the production build.

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which checks the content bank, builds with `BASE_PATH=/let-it-be/`, and publishes to GitHub Pages.

<details>
<summary><b>Project layout</b></summary>

| Path | What |
| --- | --- |
| `content/*.json` | All copy and the content bank: 150 One Read cards, 120 Thought Sorter statements, 40 box sets, 32 Whatif lines, the check-in items. Nothing is hard-coded in components. |
| `src/store.ts` | State, persistence, and the rules enforced in code: daily lock, no replay, check-in lock, Urge Mode cooldown, levels. |
| `src/games/` | One Read, Sealed Box, Thought Sorter, Let It Sit. |
| `src/screens/` | Onboarding, Home, Daily Training, Tutorials, Guide, Urge Mode, Check-in, Progress, Settings, help pages. |
| `src/art/` | The Whatif, Moss the snail, the garden, and the other inline SVG art. No image assets. |
| `scripts/check-content.mjs` | Fails if the content bank is short or any copy breaks the tone rules. |
| `scripts/shots.mjs` | Walks every screen in a real browser at phone and desktop size and saves screenshots. |
| `scripts/readme-images.mjs` | Rebuilds the images in this README (`npm run images:readme`). |

Built with React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion and Zustand.

</details>

## Status

This is a first version. Before wider release:

- [ ] **The weekly check-in uses 18 stand-in questions**, not a validated scale. The design calls for the OCI-R, whose reuse terms for a public app are unconfirmed. The app labels them as draft. To install a licensed scale, replace the items in `content/checkin.json` and set `"validated": true`.
- [ ] **Thought Sorter statements need a clinician's review.**
- [ ] **Measure whether it helps.** One person's trend can't show that. The plan is a small pilot with a clinician or research group.
- [ ] Crisis numbers beyond the US, minimum age and privacy wording.
- [ ] Reminders fire only while the game is open or installed and running, because a static site has no server to push from.

Ideas for after v1 include a personal exposure ladder, other OCD subtypes, and more content reviewed offline before it enters the bank.
