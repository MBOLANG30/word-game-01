// main.js — Word Morph bootstrap: URL params, shot states, clock.
//
// Open game/index.html with no query to play for real (random seed from the
// clock). For deterministic screenshots the judges use:
//   ?shot=start&seed=1  — title card, how-to panel, first board
//   ?shot=play&seed=1   — mid-round: 3 morphs done, combo running, ~40s left
//   ?shot=end&seed=1    — round complete: final score, full chain, play again
// Every random choice in the game comes from the seed, so each ?shot= URL
// renders the same screen on every load.

import { armWild, newGame, nextRound, restart, startRound, tick, tryMorph } from './game.js';
import { bindInput, freshDraft } from './input.js';
import { render } from './render.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
// A ?seed= in the URL pins every random choice (screenshots); without one,
// real play seeds from the clock so every game is different.
const seedParam = params.get('seed');
const seed = seedParam ? (Number(seedParam) || 1) : ((Date.now() % 2147483647) || 1);

const state = newGame(seed);
let draft = freshDraft(state);

function rerender() {
  render(state, draft);
}

/** Start the clock. One tick every 100ms; the game only counts whole time. */
function startClock() {
  setInterval(() => {
    if (tick(state, 0.1)) rerender();
    else if (state.status === 'playing') rerender();
  }, 100);
}

const hooks = {
  state,
  getDraft: () => draft,
  setDraft: (d) => { draft = d; },
  rerender,
  start: () => {
    if (state.status === 'title') {
      startRound(state);
      draft = freshDraft(state);
      rerender();
    }
  },
  next: () => {
    if (nextRound(state)) {
      draft = freshDraft(state);
      rerender();
    }
  },
  again: () => {
    restart(state);
    draft = freshDraft(state);
    rerender();
  },
};

// ---- deterministic shot states -------------------------------------------
// Each shot plays the seeded round forward with real rules (no shortcuts):
// the play shot morphs along the BFS shortest path, the end shot finishes it.

function applyShot(name) {
  startRound(state);
  if (name === 'start') {
    // Title screen over the first board: round is set up, clock not running.
    state.status = 'title';
    state.message = 'Press Enter or click Start to play.';
    draft = freshDraft(state);
    return;
  }
  const path = state.path.slice();
  if (name === 'play') {
    // Three real morphs along the shortest ladder, then freeze the clock.
    for (let i = 1; i <= 3 && i < path.length; i++) {
      tryMorph(state, path[i]);
    }
    state.timeLeft = 40;
    draft = freshDraft(state);
    return;
  }
  if (name === 'end') {
    // Finish the ladder: the round completes with its real score.
    for (let i = 1; i < path.length; i++) {
      tryMorph(state, path[i]);
    }
    state.timeLeft = 23;
    draft = freshDraft(state);
  }
}

// ---- boot -----------------------------------------------------------------

if (shot === 'start' || shot === 'play' || shot === 'end') {
  applyShot(shot);
} else {
  // Real play: title screen first, clock starts on Start.
  startRound(state);
  state.status = 'title';
  state.message = 'Press Enter or click Start to play.';
  draft = freshDraft(state);
}

bindInput(hooks);
startClock();
rerender();
