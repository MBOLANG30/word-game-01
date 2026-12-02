// game.js — Word Morph core logic: rounds, morphs, BFS, scoring.
//
// The game is a word-ladder arcade. Each round gives a start word and a
// target word; every move changes exactly ONE letter and must land on a real
// word from words.js. The target is always reachable: setupRound runs a BFS
// over the wordlist and only accepts targets whose shortest path is 3-6
// steps long. One letter position is FROZEN each round and cannot change.
// One WILD move per round may break the wordlist rule once.
//
// This module holds no DOM and no timers: it is pure state plus the rules.
// render.js draws the state, input.js feeds it moves, main.js owns the clock.

import { WORDS, hamming, isWord } from './words.js';
import { createRng, nextInt, pick } from './random.js';

export const ROUND_SECONDS = 75;
export const MAX_HINTS = 3;
export const RARE_LETTERS = new Set(['j', 'q', 'x', 'z']);
export const RARE_BONUS = 5;
export const HINT_COST = 15;
export const ROUND_BONUS = 50;

// ---- word graph (built once, lazily) ------------------------------------

// Adjacency list: word -> words one letter away. Built on first use.
let adjacency = null;

function graph() {
  if (adjacency) return adjacency;
  adjacency = new Map();
  for (const w of WORDS) adjacency.set(w, []);
  for (let i = 0; i < WORDS.length; i++) {
    for (let j = i + 1; j < WORDS.length; j++) {
      if (hamming(WORDS[i], WORDS[j]) === 1) {
        adjacency.get(WORDS[i]).push(WORDS[j]);
        adjacency.get(WORDS[j]).push(WORDS[i]);
      }
    }
  }
  for (const list of adjacency.values()) list.sort();
  return adjacency;
}

// The big connected component of the graph, found once by BFS from 'word'.
// Start words are always drawn from here, so a round can always be built.
let mainComponent = null;

export function componentWords() {
  if (mainComponent) return mainComponent;
  const g = graph();
  const seen = new Set(['word']);
  const queue = ['word'];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const n of g.get(cur)) {
      if (!seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  mainComponent = [...seen].sort();
  return mainComponent;
}

/**
 * Neighbours of `word`: words one letter away. From the graph when the word
 * is listed; computed on the fly when it is not (a wild morph can leave the
 * player on a non-word, and the ladder still continues from there).
 */
function neighboursOf(word) {
  const g = graph();
  if (g.has(word)) return g.get(word);
  const out = [];
  for (const w of WORDS) {
    if (hamming(word, w) === 1) out.push(w);
  }
  return out.sort();
}

/**
 * Shortest ladder from `from` to `to`, as a list of words including both
 * ends, or null when unreachable. Plain BFS. When `frozenIndex` is given,
 * every ladder word must keep `from`'s letter at that position — the frozen
 * rule applies to the path the game suggests, not just to the player's moves,
 * or the hint could point at a step the player is not allowed to make.
 */
export function shortestPath(from, to, frozenIndex = -1) {
  if (from === to) return [from];
  const frozenLetter = frozenIndex >= 0 ? from[frozenIndex] : null;
  const prev = new Map([[from, null]]);
  const queue = [from];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const n of neighboursOf(cur)) {
      if (prev.has(n)) continue;
      if (frozenLetter !== null && n[frozenIndex] !== frozenLetter) continue;
      prev.set(n, cur);
      if (n === to) {
        const path = [to];
        let node = to;
        while (prev.get(node) !== null) {
          node = prev.get(node);
          path.unshift(node);
        }
        return path;
      }
      queue.push(n);
    }
  }
  return null;
}

/**
 * All words reachable from `from` at a BFS distance between min and max,
 * staying inside the frozen-letter rule (see shortestPath).
 */
function targetsInRange(from, minDist, maxDist, frozenIndex = -1) {
  const frozenLetter = frozenIndex >= 0 ? from[frozenIndex] : null;
  const dist = new Map([[from, 0]]);
  const queue = [from];
  const found = [];
  while (queue.length > 0) {
    const cur = queue.shift();
    const d = dist.get(cur);
    if (d >= minDist && d <= maxDist) found.push(cur);
    if (d >= maxDist) continue;
    for (const n of neighboursOf(cur)) {
      if (dist.has(n)) continue;
      if (frozenLetter !== null && n[frozenIndex] !== frozenLetter) continue;
      dist.set(n, d + 1);
      queue.push(n);
    }
  }
  return found.sort();
}

// ---- state ---------------------------------------------------------------

/**
 * A fresh game for `seed`. Nothing is on screen yet: call startRound (or
 * one of the shot builders in main.js) to set up round one.
 */
export function newGame(seed) {
  return {
    seed,
    rng: createRng(seed),
    round: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    morphs: 0,
    startWord: '',
    current: '',
    target: '',
    frozenIndex: -1,
    wildLeft: 1,
    wildArmed: false,
    hintsLeft: MAX_HINTS,
    chain: [],
    timeLeft: ROUND_SECONDS,
    roundTime: ROUND_SECONDS,
    status: 'title', // title | playing | roundDone | over
    message: 'Pick a letter, change it, make a word.',
    lastGain: 0,
    hintWord: '',
    path: [],
  };
}

function roundDistanceRange(round) {
  if (round <= 1) return [3, 4];
  if (round === 2) return [4, 5];
  return [4, 6];
}

/**
 * Set up a new round: pick a start word from the main component, then a
 * target whose shortest ladder is inside the round's distance range, then
 * freeze one letter position. Retries with a new start if a range is empty
 * (never happens inside the main component, but the loop is the guarantee).
 */
export function startRound(state) {
  state.round += 1;
  const [minDist, maxDist] = roundDistanceRange(state.round);
  const pool = componentWords();
  for (let attempt = 0; attempt < 200; attempt++) {
    const start = pick(state.rng, pool);
    // Freeze first, then choose the target: the ladder must be walkable
    // without ever changing the frozen letter.
    const frozenIndex = nextInt(state.rng, 4);
    const targets = targetsInRange(start, minDist, maxDist, frozenIndex);
    if (targets.length === 0) continue;
    const target = pick(state.rng, targets);
    state.startWord = start;
    state.current = start;
    state.target = target;
    state.frozenIndex = frozenIndex;
    state.wildLeft = 1;
    state.wildArmed = false;
    state.hintsLeft = MAX_HINTS;
    state.chain = [start];
    state.timeLeft = ROUND_SECONDS;
    state.roundTime = ROUND_SECONDS;
    state.combo = 0;
    state.status = 'playing';
    state.message = `Round ${state.round}: morph ${start.toUpperCase()} into ${target.toUpperCase()}!`;
    state.hintWord = '';
    state.lastGain = 0;
    state.path = shortestPath(start, target, state.frozenIndex) || [];
    return true;
  }
  return false;
}

/** Hamming distance from the current word to the target. */
export function distanceToTarget(state) {
  return hamming(state.current, state.target);
}

/** The next word on a shortest ladder to the target, or '' when none. */
export function nextStepHint(state) {
  const path = shortestPath(state.current, state.target, state.frozenIndex);
  if (!path || path.length < 2) return '';
  return path[1];
}

// ---- moves ----------------------------------------------------------------

/**
 * Try to morph the current word into `candidate` (already upper/lowercase
 * normalised to lowercase by the caller). Returns { ok, reason, points }.
 * A move is legal when it changes exactly one letter, leaves the frozen
 * position alone, and lands on a word in the list — unless a wild move is
 * armed, which skips the wordlist check once.
 */
export function tryMorph(state, candidate) {
  const word = String(candidate).toLowerCase();
  if (state.status !== 'playing') return { ok: false, reason: 'The round is not running.', points: 0 };
  if (word.length !== 4) return { ok: false, reason: 'Words are 4 letters.', points: 0 };
  if (word === state.current) return { ok: false, reason: 'That is the word you already have.', points: 0 };
  if (hamming(word, state.current) !== 1) {
    return { ok: false, reason: 'Change exactly ONE letter.', points: 0 };
  }
  const changedAt = changedIndex(state.current, word);
  if (changedAt === state.frozenIndex) {
    return { ok: false, reason: `Letter ${changedAt + 1} is FROZEN this round.`, points: 0 };
  }
  const wild = state.wildArmed;
  if (!wild && !isWord(word)) {
    return { ok: false, reason: `${word.toUpperCase()} is not in the wordlist.`, points: 0 };
  }
  if (wild) {
    state.wildArmed = false;
    state.wildLeft = 0;
  }
  state.combo += 1;
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;
  let points = 8 + 2 * state.combo;
  if (RARE_LETTERS.has(word[changedAt])) points += RARE_BONUS;
  state.score += points;
  state.lastGain = points;
  state.morphs += 1;
  state.current = word;
  state.chain.push(word);
  state.hintWord = '';
  state.path = shortestPath(state.current, state.target, state.frozenIndex) || [];
  if (word === state.target) {
    const timeBonus = Math.round(state.timeLeft) * 2;
    state.score += ROUND_BONUS + timeBonus;
    state.lastGain = ROUND_BONUS + timeBonus;
    state.status = 'roundDone';
    state.message = `Target reached! +${ROUND_BONUS} round bonus, +${timeBonus} time bonus.`;
  } else {
    const rare = RARE_LETTERS.has(word[changedAt]) ? ` Rare letter +${RARE_BONUS}!` : '';
    state.message = `${word.toUpperCase()}! +${points} points.${rare}`;
  }
  return { ok: true, reason: '', points };
}

function changedIndex(a, b) {
  for (let i = 0; i < 4; i++) if (a[i] !== b[i]) return i;
  return -1;
}

/** Spend a hint: reveal the next ladder step, -15 points, max 3 per round. */
export function useHint(state) {
  if (state.status !== 'playing') return { ok: false, reason: 'The round is not running.' };
  if (state.hintsLeft <= 0) return { ok: false, reason: 'No hints left this round.' };
  const next = nextStepHint(state);
  if (!next) return { ok: false, reason: 'No hint: you are already there.' };
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintWord = next;
  state.message = `Hint: try ${next.toUpperCase()} next. (-${HINT_COST} points)`;
  return { ok: true, reason: '' };
}

/** Arm the wild tile: the next morph may land on any 4 letters, once. */
export function armWild(state) {
  if (state.status !== 'playing') return { ok: false, reason: 'The round is not running.' };
  if (state.wildLeft <= 0) return { ok: false, reason: 'Wild already used this round.' };
  if (state.wildArmed) return { ok: false, reason: 'Wild is already armed.' };
  state.wildArmed = true;
  state.message = 'WILD armed: your next morph can be ANY 4 letters.';
  return { ok: true, reason: '' };
}

/** Tick the clock by `dt` seconds. Returns true when time just ran out. */
export function tick(state, dt) {
  if (state.status !== 'playing') return false;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) {
    state.status = 'over';
    state.message = 'Time up! Final score below — play again?';
    return true;
  }
  return false;
}

/** Continue after a finished round: next round, harder ladder. */
export function nextRound(state) {
  if (state.status !== 'roundDone') return false;
  return startRound(state);
}

/** Restart from scratch with the same seed (used by Play Again). */
export function restart(state) {
  const fresh = newGame(state.seed);
  Object.assign(state, fresh);
  state.round = 0;
  startRound(state);
  return state;
}
