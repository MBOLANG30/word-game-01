// render.js — draws the Word Morph state into the DOM.
//
// render.js never owns game rules: it reads a state object from game.js and
// updates text, classes and widths. It is called after every move and on
// every clock tick, and it is idempotent — calling it twice shows the same
// screen. All ids it touches live in index.html.

import { distanceToTarget } from './game.js';

const $ = (id) => document.getElementById(id);

function tileLetter(letter, extraClass) {
  const span = document.createElement('span');
  span.className = `tile ${extraClass || ''}`.trim();
  span.textContent = letter.toUpperCase();
  return span;
}

/**
 * Render a 4-letter word as tiles into `el`.
 * `frozenIndex` marks one tile LOCKED, `selectedIndex` highlights the tile
 * the player is editing, `changedAt` flashes the letter that just changed.
 */
export function renderWordTiles(el, word, frozenIndex, selectedIndex, changedAt) {
  el.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const cls = [];
    if (i === frozenIndex) cls.push('frozen');
    if (i === selectedIndex) cls.push('selected');
    if (i === changedAt) cls.push('changed');
    const tile = tileLetter(word[i] || '·', cls.join(' '));
    if (i === frozenIndex) {
      const tag = document.createElement('span');
      tag.className = 'lock-tag';
      tag.textContent = 'LOCKED';
      tile.appendChild(tag);
    }
    el.appendChild(tile);
  }
}

/** The whole screen, from one state object plus the current draft. */
export function render(state, draft) {
  const playing = state.status === 'playing';
  const over = state.status === 'over';
  const done = state.status === 'roundDone';

  // Header stats.
  $('stat-round').textContent = `Round ${Math.max(state.round, 1)}`;
  $('stat-score').textContent = String(state.score);
  $('stat-combo').textContent = state.combo > 1 ? `x${state.combo} combo` : 'no combo';
  // Show what the NEXT morph pays, so the rising combo is obvious on screen:
  // a morph pays 8 + 2 * (new combo), so the next one pays 10 + 2 * combo.
  $('stat-best').textContent = `best x${state.bestCombo} · next +${10 + 2 * state.combo}`;

  // Timer bar + seconds.
  const pct = Math.max(0, Math.min(100, (state.timeLeft / state.roundTime) * 100));
  $('timer-fill').style.width = `${pct}%`;
  $('timer-fill').className = `timer-fill${state.timeLeft <= 10 && playing ? ' danger' : ''}`;
  $('timer-text').textContent = `${Math.ceil(state.timeLeft)}s`;

  // Target word + distance.
  renderWordTiles($('target-tiles'), state.target || '????', -1, -1, -1);
  const dist = state.current && state.target ? distanceToTarget(state) : 0;
  $('target-distance').textContent =
    state.target ? (dist === 0 ? 'Target reached!' : `${dist} letter${dist === 1 ? '' : 's'} away`) : '';

  // Current word tiles. The selected tile is the one the draft edits.
  const selected = draft.selected;
  const changedAt = state.chain.length > 1 && state.current === state.chain[state.chain.length - 1]
    ? changedIndexOf(state.chain[state.chain.length - 2], state.current)
    : -1;
  renderWordTiles($('current-tiles'), state.current || '????', state.frozenIndex, playing ? selected : -1, changedAt);

  // Draft line: what the player is about to submit.
  const draftWord = draft.word.join('').toUpperCase();
  $('draft-word').textContent = draftWord;
  $('draft-word').className = `draft-word${state.wildArmed ? ' wild' : ''}`;
  $('draft-hint').textContent = state.wildArmed
    ? 'WILD armed — any 4 letters count'
    : 'Click a tile (or press 1-4), type a letter, Enter to morph';

  // Feedback message.
  $('message').textContent = state.message;
  $('message').className = `message${state.lastGain > 0 && playing ? ' gain' : ''}`;

  // Hint preview, when one was bought.
  $('hint-line').textContent = state.hintWord
    ? `Hint says: ${state.hintWord.toUpperCase()}`
    : '';

  // Morph chain (latest last, newest highlighted).
  const chainEl = $('chain');
  chainEl.innerHTML = '';
  state.chain.forEach((word, i) => {
    if (i > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'chain-arrow';
      arrow.textContent = '→';
      chainEl.appendChild(arrow);
    }
    const chip = document.createElement('span');
    chip.className = `chain-word${i === state.chain.length - 1 ? ' current' : ''}`;
    chip.textContent = word.toUpperCase();
    chainEl.appendChild(chip);
  });

  // Buttons: what is usable right now.
  $('btn-hint').disabled = !playing || state.hintsLeft <= 0;
  $('btn-hint').textContent = `Hint (${state.hintsLeft} left, -15)`;
  $('btn-wild').disabled = !playing || state.wildLeft <= 0 || state.wildArmed;
  $('btn-wild').textContent = state.wildArmed
    ? 'Wild ARMED'
    : state.wildLeft > 0 ? 'Wild tile (1x)' : 'Wild used';
  $('btn-start').style.display = state.status === 'title' ? '' : 'none';
  $('btn-next').style.display = done ? '' : 'none';
  $('btn-again').style.display = over ? '' : 'none';

  // End screens.
  $('banner').style.display = (done || over) ? '' : 'none';
  if (done) {
    $('banner-title').textContent = 'Round complete!';
    $('banner-sub').textContent =
      `You morphed ${state.startWord.toUpperCase()} into ${state.target.toUpperCase()} ` +
      `in ${state.chain.length - 1} steps. Score ${state.score} — next round is harder.`;
    $('btn-next').textContent = `Next round (${state.round + 1})`;
  }
  if (over) {
    $('banner-title').textContent = 'Time up — game over';
    $('banner-sub').textContent =
      `Final score ${state.score} · ${state.morphs} morphs · best combo x${state.bestCombo}. ` +
      `You stopped ${dist} letter${dist === 1 ? '' : 's'} from ${state.target.toUpperCase()}.`;
  }

  // Title overlay on the board before the first round starts.
  $('title-card').style.display = state.status === 'title' ? '' : 'none';

  // Keyboard buttons: disable the frozen-position letters? No — letters are
  // always typeable; the frozen rule blocks the position, not the letter.
  document.querySelectorAll('#keyboard button').forEach((b) => {
    b.disabled = !playing;
  });
}

function changedIndexOf(a, b) {
  if (!a || !b) return -1;
  for (let i = 0; i < 4; i++) if (a[i] !== b[i]) return i;
  return -1;
}
