// input.js — keyboard and click input for Word Morph.
//
// The draft is the word the player is building: it starts as a copy of the
// current word, one position is selected, typing a letter replaces the
// letter at that position and moves the selection on. Enter submits the
// draft as a morph; Backspace clears the draft back to the current word.
// Clicking a current-word tile selects its position; clicking an on-screen
// keyboard letter types it. Keys 1-4 select a position directly.
//
// input.js never touches the score or the clock: it calls the rule functions
// in game.js and asks main.js to re-render.

import { armWild, tryMorph, useHint } from './game.js';

/**
 * A fresh draft for the current word: the word itself, with position 0
 * selected (or the first non-frozen position, so typing just works).
 */
export function freshDraft(state) {
  const word = (state.current || '????').split('');
  let selected = 0;
  while (selected < 4 && selected === state.frozenIndex) selected++;
  if (selected > 3) selected = 0;
  return { word, selected };
}

/** Move the selection to the next editable position (skips frozen). */
function advanceSelection(state, draft) {
  for (let step = 0; step < 4; step++) {
    draft.selected = (draft.selected + 1) % 4;
    if (draft.selected !== state.frozenIndex) return;
  }
}

/**
 * Wire every control. `hooks` is what input needs from main.js:
 *   { state, getDraft, setDraft, rerender, start, next, again }
 * `getDraft`/`setDraft` let the draft live in main.js; `rerender` redraws.
 */
export function bindInput(hooks) {
  const { state } = hooks;

  function typeLetter(letter) {
    if (state.status !== 'playing') return;
    const draft = hooks.getDraft();
    if (draft.selected === state.frozenIndex) advanceSelection(state, draft);
    draft.word[draft.selected] = letter.toLowerCase();
    advanceSelection(state, draft);
    hooks.setDraft(draft);
    hooks.rerender();
  }

  function submitDraft() {
    if (state.status !== 'playing') return;
    const draft = hooks.getDraft();
    const result = tryMorph(state, draft.word.join(''));
    if (result.ok) {
      hooks.setDraft(freshDraft(state));
    } else {
      state.message = result.reason;
      state.lastGain = 0;
    }
    hooks.rerender();
  }

  function selectPosition(i) {
    if (state.status !== 'playing') return;
    if (i === state.frozenIndex) {
      state.message = `Letter ${i + 1} is FROZEN this round — pick another.`;
      state.lastGain = 0;
      hooks.rerender();
      return;
    }
    const draft = hooks.getDraft();
    draft.selected = i;
    hooks.setDraft(draft);
    hooks.rerender();
  }

  // Physical keyboard.
  document.addEventListener('keydown', (event) => {
    if (state.status === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      hooks.start();
      return;
    }
    if (event.key >= '1' && event.key <= '4') {
      selectPosition(Number(event.key) - 1);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      // Move the selection to the previous / next editable position.
      event.preventDefault();
      if (state.status !== 'playing') return;
      const draft = hooks.getDraft();
      const step = event.key === 'ArrowRight' ? 1 : 3;
      for (let i = 0; i < 4; i++) {
        draft.selected = (draft.selected + step) % 4;
        if (draft.selected !== state.frozenIndex) break;
      }
      hooks.setDraft(draft);
      hooks.rerender();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      submitDraft();
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      hooks.setDraft(freshDraft(state));
      hooks.rerender();
      return;
    }
    if (event.key === 'Escape') {
      hooks.setDraft(freshDraft(state));
      state.wildArmed = false;
      hooks.rerender();
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) {
      typeLetter(event.key);
    }
  });

  // Click a current-word tile to select its position.
  document.getElementById('current-tiles').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile) return;
    const tiles = [...document.getElementById('current-tiles').children];
    selectPosition(tiles.indexOf(tile));
  });

  // On-screen keyboard.
  document.getElementById('keyboard').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    typeLetter(button.dataset.letter);
  });

  // Action buttons.
  document.getElementById('btn-hint').addEventListener('click', () => {
    const result = useHint(state);
    if (!result.ok) state.message = result.reason;
    hooks.rerender();
  });
  document.getElementById('btn-wild').addEventListener('click', () => {
    const result = armWild(state);
    if (!result.ok) state.message = result.reason;
    hooks.rerender();
  });
  document.getElementById('btn-start').addEventListener('click', () => hooks.start());
  document.getElementById('btn-next').addEventListener('click', () => hooks.next());
  document.getElementById('btn-again').addEventListener('click', () => hooks.again());
}
