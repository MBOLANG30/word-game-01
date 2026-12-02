// words.js — the Word Morph wordlist.
//
// Every entry is a common four-letter English word, written by hand for this
// game. Words that share three letters are one morph apart, so the ladder
// graph stays dense: most words sit in one big connected component, and a
// start word almost always has a reachable target 3-6 steps away. The game
// never picks a target it cannot reach: game.js runs a BFS over this list
// before a round starts and only accepts targets with a shortest path of
// length 3-6. The list is sorted and de-duplicated. No network is used; the
// list ships inside the game.

export const WORDS = [
  'able', 'acid', 'aged', 'also', 'area', 'army', 'away', 'baby', 'back', 'bail',
  'bait', 'bake', 'bald', 'bale', 'bank', 'bard', 'bare', 'bark', 'barn', 'base',
  'bash', 'bask', 'bass', 'bate', 'bath', 'bead', 'beak', 'beam', 'bean', 'bear',
  'beat', 'beck', 'beef', 'beep', 'beer', 'bell', 'belt', 'bent', 'best', 'bill',
  'bird', 'bite', 'blab', 'blew', 'blob', 'blog', 'blow', 'blue', 'boar', 'boat',
  'body', 'boil', 'bold', 'bolt', 'bond', 'bone', 'bong', 'book', 'boom', 'boon',
  'boot', 'bore', 'born', 'boss', 'both', 'bout', 'bowl', 'brag', 'bray', 'brew',
  'brig', 'brow', 'buck', 'bulk', 'bump', 'bunk', 'burn', 'bury', 'bush',
  'bust', 'busy', 'butt', 'buzz', 'cafe', 'cake', 'calf', 'calm', 'came', 'camp',
  'cane', 'cant', 'cape', 'card', 'care', 'carp', 'cart', 'case', 'cash', 'cask',
  'cast', 'cave', 'cell', 'cent', 'chat', 'chef', 'chew', 'chin', 'chip', 'chop',
  'chug', 'cite', 'city', 'clam', 'clap', 'claw', 'clay', 'clip', 'clog', 'club',
  'clue', 'coal', 'coat', 'cock', 'code', 'coil', 'coin', 'cold', 'colt', 'comb',
  'come', 'cone', 'cook', 'cool', 'coon', 'coot', 'cope', 'copy', 'cord', 'core',
  'cork', 'corn', 'cost', 'cove', 'cowl', 'cozy', 'crab', 'crag', 'crew', 'crib',
  'crop', 'crow', 'cube', 'cult', 'curb', 'curd', 'cure', 'curl', 'curt', 'cute',
  'daft', 'dale', 'damp', 'dank', 'dare', 'dark', 'darn', 'dart', 'dash', 'data',
  'date', 'dawn', 'daze', 'dead', 'deaf', 'deal', 'dean', 'dear', 'debt', 'deck',
  'deed', 'deem', 'deep', 'deer', 'dell', 'demo', 'dent', 'deny', 'desk', 'dice',
  'died', 'diet', 'dill', 'dime', 'dine', 'ding', 'dirt', 'dish', 'dive',
  'dock', 'does', 'doll', 'dome', 'done', 'doom', 'door', 'dope', 'dorm', 'dose',
  'dote', 'dove', 'down', 'doze', 'drab', 'drag', 'draw', 'drew', 'drip', 'drop',
  'drug', 'drum', 'duck', 'dude', 'dull', 'dumb', 'dump', 'dune', 'dung', 'dunk',
  'dusk', 'dust', 'duty', 'each', 'earn', 'ease', 'east', 'easy', 'edge', 'edit',
  'else', 'emit', 'ends', 'envy', 'epic', 'even', 'ever', 'evil', 'exam', 'exit',
  'face', 'fact', 'fade', 'fail', 'fair', 'fake', 'fame', 'fare', 'farm', 'fast',
  'fate', 'fear', 'feat', 'feed', 'feel', 'fell', 'felt', 'fern', 'file', 'fill',
  'film', 'find', 'fine', 'fire', 'firm', 'fish', 'fist', 'five', 'flag', 'flap',
  'flat', 'flaw', 'flax', 'flay', 'flee', 'flew', 'flex', 'flip', 'flog', 'flop',
  'flow', 'flue', 'foil', 'fold', 'folk', 'fond', 'font', 'food', 'fool', 'foot',
  'ford', 'fore', 'fork', 'form', 'fort', 'foul', 'four', 'fowl', 'fray', 'free',
  'frog', 'from', 'fuel', 'full', 'fund', 'fuss', 'gain', 'gait', 'gale', 'game',
  'gape', 'gash', 'gate', 'gave', 'gaze', 'gear', 'gene', 'gent', 'germ', 'gift',
  'gill', 'gilt', 'gird', 'girl', 'gist', 'give', 'glad', 'glee', 'glob', 'glow',
  'glue', 'glug', 'goal', 'goat', 'gold', 'golf', 'gone', 'good', 'gosh', 'gout',
  'gown', 'grab', 'gray', 'grew', 'grin', 'grip', 'grit', 'grow', 'grub', 'gust',
  'hack', 'hail', 'hair', 'hale', 'half', 'hall', 'halt', 'hand', 'hang', 'hank',
  'hard', 'hare', 'hark', 'harm', 'hart', 'hash', 'hate', 'have', 'hawk', 'haze',
  'head', 'heal', 'hear', 'heat', 'heck', 'heed', 'heel', 'held', 'hell', 'help',
  'herb', 'herd', 'here', 'hero', 'hers', 'hide', 'high', 'hill', 'hint', 'hire',
  'hive', 'hock', 'hold', 'hole', 'holy', 'home', 'honk', 'hood', 'hook', 'hoot',
  'hope', 'horn', 'hose', 'host', 'hour', 'howl', 'huge', 'hump', 'hung', 'hunk',
  'hunt', 'hurt', 'icon', 'idea', 'idle', 'inch', 'info', 'into', 'iron', 'item',
  'jack', 'jail', 'jazz', 'jeep', 'jeer', 'jell', 'jerk', 'jest', 'jilt', 'jive',
  'jock', 'join', 'joke', 'jolt', 'jowl', 'jump', 'junk', 'just', 'jute', 'keel',
  'keen', 'keep', 'kept', 'kick', 'kill', 'kilt', 'kind', 'king', 'kink', 'kiss',
  'kite', 'knee', 'knew', 'knob', 'know', 'lace', 'lack', 'lady', 'laid', 'lain',
  'lair', 'lake', 'lamp', 'land', 'lane', 'lard', 'lark', 'lash', 'lass', 'last',
  'late', 'lave', 'lawn', 'laze', 'lazy', 'lead', 'leaf', 'leak', 'lean', 'leek',
  'leer', 'left', 'lend', 'lens', 'lent', 'less', 'lest', 'liar', 'lice', 'lick',
  'life', 'lift', 'like', 'limb', 'limp', 'line', 'link', 'lint', 'lion', 'list',
  'lite', 'live', 'load', 'loaf', 'loan', 'lock', 'loin', 'lone', 'long', 'look',
  'loom', 'loot', 'lord', 'lore', 'lose', 'loss', 'lost', 'loud', 'love', 'luck',
  'lump', 'lung', 'lute', 'mace', 'made', 'mail', 'main', 'make', 'male', 'mall',
  'malt', 'mane', 'many', 'mare', 'mark', 'mart', 'mash', 'mask', 'mass', 'mate',
  'math', 'maze', 'mead', 'meal', 'mean', 'meat', 'meek', 'meet', 'melt', 'menu',
  'mere', 'mess', 'mice', 'mild', 'mile', 'milk', 'mill', 'mind', 'mine', 'mink',
  'mint', 'miss', 'mist', 'mite', 'moat', 'mock', 'mode', 'mold', 'molt', 'monk',
  'mood', 'moon', 'moot', 'mope', 'more', 'morn', 'moss', 'most', 'mote', 'move',
  'much', 'muck', 'murk', 'must', 'mute', 'myth', 'nail', 'name', 'nape', 'near',
  'neat', 'neck', 'need', 'nerd', 'nest', 'news', 'next', 'nice', 'nick', 'nine',
  'node', 'none', 'noon', 'norm', 'nose', 'note', 'noun', 'null', 'numb', 'oath',
  'obey', 'odds', 'once', 'only', 'onto', 'open', 'oral', 'ours', 'oven', 'over',
  'pace', 'pack', 'page', 'pail', 'pain', 'pair', 'pale', 'palm', 'pane', 'pant',
  'pare', 'park', 'part', 'pass', 'past', 'path', 'pave', 'peak', 'pear', 'peat',
  'peck', 'peek', 'peel', 'peep', 'peer', 'perk', 'pest', 'pick', 'pile', 'pill',
  'pimp', 'pine', 'ping', 'pink', 'pint', 'pipe', 'pity', 'plan', 'play', 'plop',
  'plot', 'plow', 'plug', 'plus', 'poem', 'poet', 'pole', 'poll', 'pool', 'poor',
  'pore', 'pork', 'port', 'pose', 'posh', 'post', 'pour', 'pout', 'pray', 'prep',
  'prey', 'prog', 'prop', 'puck', 'pull', 'pump', 'pure', 'push', 'quad', 'quay',
  'quit', 'quiz', 'race', 'rack', 'rage', 'raid', 'rail', 'rain', 'rake', 'ramp',
  'rang', 'rank', 'rant', 'rare', 'rash', 'rate', 'rave', 'raze', 'read', 'real',
  'ream', 'rear', 'reed', 'reel', 'rein', 'rely', 'rent', 'rest', 'rice', 'rich',
  'ride', 'ring', 'riot', 'ripe', 'rise', 'risk', 'road', 'roam', 'roar', 'robe',
  'rock', 'role', 'roll', 'romp', 'roof', 'rook', 'room', 'root', 'rope', 'rose',
  'rosy', 'rote', 'rout', 'rove', 'rude', 'rule', 'rung', 'rush', 'rust', 'ruth',
  'sack', 'safe', 'saga', 'sage', 'sail', 'sake', 'sale', 'salt', 'same', 'sand',
  'sane', 'sang', 'sank', 'sash', 'sate', 'save', 'scan', 'scar', 'seal', 'seam',
  'sear', 'seat', 'sect', 'seed', 'seek', 'seem', 'seen', 'seep', 'seer',
  'sell', 'send', 'sent', 'sept', 'sham', 'shed', 'shin', 'ship', 'shoe', 'shop',
  'shot', 'show', 'sick', 'side', 'sigh', 'sign', 'silk', 'sill', 'sing', 'sink',
  'site', 'size', 'skew', 'skid', 'skin', 'skip', 'slab', 'slag', 'slam', 'slap',
  'slaw', 'sled', 'slid', 'slim', 'slip', 'slit', 'slob', 'slot', 'slow', 'slug',
  'smug', 'snap', 'snip', 'snob', 'snow', 'snub', 'snug', 'soak', 'soap', 'soar',
  'sock', 'soda', 'sofa', 'soft', 'soil', 'sold', 'sole', 'solo', 'some', 'song',
  'soon', 'soot', 'sore', 'sort', 'soul', 'soup', 'sour', 'span', 'spar', 'spat',
  'spin', 'spit', 'spot', 'spur', 'stab', 'stag', 'star', 'stay', 'stem', 'step',
  'stew', 'stir', 'stop', 'stow', 'stub', 'stud', 'stun', 'such', 'suck', 'sued',
  'suit', 'sulk', 'sump', 'sung', 'sunk', 'sure', 'surf', 'swam', 'swap', 'sway',
  'swim', 'tack', 'tact', 'tail', 'take', 'tale', 'talk', 'tall', 'tame', 'tamp',
  'tank', 'tape', 'tart', 'task', 'team', 'tear', 'tech', 'teen', 'tell', 'tend',
  'tent', 'term', 'tern', 'test', 'text', 'than', 'that', 'them', 'then', 'they',
  'thin', 'this', 'thug', 'tick', 'tide', 'tile', 'till', 'tilt', 'time', 'tine',
  'tint', 'tiny', 'tire', 'toad', 'toil', 'told', 'toll', 'tomb', 'tone', 'tong',
  'took', 'tool', 'toot', 'tore', 'torn', 'toss', 'tour', 'tout', 'town', 'trap',
  'tray', 'tree', 'trek', 'trim', 'trio', 'trip', 'trot', 'true', 'tuck', 'tune',
  'turf', 'turn', 'twig', 'twin', 'type', 'ugly', 'unit', 'upon', 'urge', 'used',
  'user', 'vain', 'vale', 'vamp', 'vary', 'vast', 'vent', 'verb', 'very', 'vest',
  'veto', 'vial', 'vice', 'view', 'vine', 'visa', 'void', 'volt', 'vote', 'wage',
  'wail', 'wait', 'wake', 'wale', 'walk', 'wall', 'wand', 'wane', 'want', 'ward',
  'ware', 'warm', 'warn', 'warp', 'wart', 'wash', 'wasp', 'wave', 'wavy', 'weak',
  'wean', 'wear', 'weed', 'week', 'weep', 'weld', 'well', 'welt', 'went', 'were',
  'west', 'what', 'whim', 'whip', 'whom', 'wick', 'wide', 'wife', 'wild', 'will',
  'wilt', 'wimp', 'wind', 'wine', 'wing', 'wink', 'wipe', 'wire', 'wise', 'wish',
  'with', 'woke', 'wolf', 'womb', 'wont', 'wood', 'wool', 'word', 'wore', 'work',
  'worm', 'worn', 'wort', 'wove', 'wrap', 'wren', 'writ', 'yard', 'yarn', 'year',
  'yell', 'yoga', 'yoke', 'yolk', 'your', 'zeal', 'zero', 'zest', 'zinc', 'zone',
  'zoom',
];

// Fast lookup set, built once. `has` is the only thing game logic needs.
export const WORD_SET = new Set(WORDS);

/** True when `word` is a four-letter word in the list. */
export function isWord(word) {
  return typeof word === 'string' && word.length === 4 && WORD_SET.has(word);
}

/** Hamming distance: how many of the four positions differ. */
export function hamming(a, b) {
  let n = 0;
  for (let i = 0; i < 4; i++) if (a[i] !== b[i]) n++;
  return n;
}

/**
 * Every word in the list exactly one letter away from `word`.
 * Sorted, so callers that pick "the first" stay deterministic.
 */
export function neighbours(word) {
  const out = [];
  for (const w of WORDS) {
    if (hamming(word, w) === 1) out.push(w);
  }
  return out.sort();
}
