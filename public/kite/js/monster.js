// The Feelings Monster: its parts, and how they're drawn.
// Ported from Playful Pathways' "Build a Feelings Monster". No color or part has a
// fixed meaning; the child decides what their monster is about.
//
// A design is { part: index into its options }. Anything missing uses the default.

const o = (v, t) => ({ v, t });
export const PARTS = [
  { id: 'body', name: 'Body', e: '🫧', first: 0, options: [o('round', 'Round'), o('tall', 'Tall'), o('cloud', 'Cloud'), o('angular', 'Pointy')] },
  { id: 'color', name: 'Color', e: '🎨', first: 0, options: [o('#83B9A5', 'Sea glass'), o('#A995C5', 'Violet'), o('#E79B7A', 'Apricot'), o('#78A8C6', 'Blue'), o('#E4C16C', 'Marigold'), o('#D77C91', 'Berry'), o('#83976F', 'Fern'), o('#87949A', 'Pebble'), o('#E2D9CA', 'Oat')] },
  { id: 'eyes', name: 'Eyes', e: '👀', first: 0, options: [o('bright', 'Bright'), o('sleepy', 'Sleepy'), o('wide', 'Wide'), o('three', 'Three'), o('wink', 'A wink'), o('none', 'None')] },
  { id: 'mouth', name: 'Mouth', e: '👄', first: 0, options: [o('smile', 'Small smile'), o('toothy', 'Toothy'), o('tongue', 'Tongue out'), o('surprised', 'Surprised'), o('wobbly', 'Wobbly'), o('frown', 'Frown'), o('none', 'None')] },
  { id: 'arms', name: 'Arms', e: '💪', first: 0, options: [o('short', 'Short'), o('long', 'Long'), o('tentacles', 'Wiggly'), o('fluffy', 'Fluffy'), o('none', 'None')] },
  { id: 'legs', name: 'Legs', e: '🦵', first: 0, options: [o('stumpy', 'Stumpy'), o('long', 'Long'), o('springy', 'Springy'), o('many', 'Extra legs'), o('none', 'None')] },
  { id: 'top', name: 'Horns and ears', e: '🦌', first: 1, options: [o('none', 'None'), o('round-ears', 'Round ears'), o('pointy-ears', 'Pointy ears'), o('curved-horns', 'Curved horns'), o('two-horns', 'Two horns')] },
  { id: 'wings', name: 'Wings', e: '🪽', first: 0, options: [o('none', 'None'), o('feather', 'Feathers'), o('bat', 'Bat wings'), o('tiny', 'Tiny')] },
  { id: 'tail', name: 'Tail', e: '🐾', first: 1, options: [o('none', 'None'), o('curly', 'Curly'), o('spade', 'Spade'), o('star', 'Star'), o('striped', 'Striped')] },
  { id: 'extra', name: 'Extras', e: '👑', first: 0, options: [o('none', 'None'), o('glasses', 'Glasses'), o('crown', 'Crown'), o('bow', 'Bow'), o('scarf', 'Scarf')] },
  { id: 'pattern', name: 'Pattern', e: '✨', first: 1, options: [o('none', 'None'), o('spots', 'Spots'), o('stripes', 'Stripes'), o('stars', 'Stars')] },
  { id: 'marks', name: 'Face marks', e: '😊', first: 1, options: [o('none', 'None'), o('freckles', 'Freckles'), o('cheeks', 'Cheeks'), o('sparkles', 'Sparkles')] },
  { id: 'back', name: 'Background', e: '🖼️', first: 0, options: [o('#F3EFE4', 'Paper'), o('#E6F0EB', 'Mint'), o('#E9EAF4', 'Cloud'), o('#F4E7E1', 'Peach'), o('#F0E9F4', 'Lilac'), o('#F7F1D9', 'Sun')] },
];

// Reads a design, keeping it safe if a saved or received value is out of range.
export const chosen = (part, get) => { const i = get(part.id); return Number.isInteger(i) && part.options[i] ? i : part.first; };

const INK = '#465b50';
const BODY = {
  round: 'M176 154c9-30 37-49 73-47 34-32 84-10 91 28 45 14 63 58 38 94 18 42 3 84-34 105-8 43-39 65-82 59-42 17-92-4-95-47-39-22-47-65-25-99-17-35-5-76 34-93Z',
  tall: 'M194 112c22-20 66-21 91-1 35-6 69 14 75 49 26 26 30 66 8 95 20 47-2 91-39 103-13 39-48 59-87 48-38 12-73-10-79-48-39-21-46-64-23-98-15-41 0-80 32-94 1-23 8-42 22-54Z',
  cloud: 'M174 193c-34-24-25-68 14-77-4-38 38-59 67-35 22-36 74-24 78 17 42-4 60 41 36 70 35 24 30 66-4 86 13 40-19 73-56 67-25 34-72 28-86-8-43 2-65-39-49-69-27-6-38-33-28-51 8-14 16-20 28-20Z',
  angular: 'M260 103 330 138 375 198 365 276 345 341 289 388 230 386 175 350 145 284 151 206 189 144Z',
};
const SPOTS = [[188, 206], [330, 205], [184, 322], [325, 337], [268, 366]];
const bent = (x, y) => `<path d="M${x - 14} ${y}q14 15 28 0" fill="none" stroke-width="6"/>`;

const TAIL = { curly: 'M365 330c39 10 54 35 39 57-10 14-31 10-29-4 1-8 11-11 16-5', striped: 'M367 329c46 7 59 31 52 52-5 15-24 20-34 10', spade: 'M367 329c45 13 54 39 37 61', star: 'M367 329c45 13 54 39 37 61' };
const TAIL_TIP = {
  curly: '',
  spade: (c) => `<path d="m402 380 20-4 10 14-10 14-20-4Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`,
  star: () => `<path d="m409 372 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" fill="#E4C16C" stroke="${INK}" stroke-width="3"/>`,
  striped: () => '<path d="m405 356 11 4m-5 17 11 4" stroke="#fffdf8" stroke-width="5"/>',
};
const WINGS = {
  feather: 'M171 251c-40-35-60-29-60-4 0 10 12 16 24 14-21 13-22 32-9 39 15 8 29-2 40-16m183-33c40-35 60-29 60-4 0 10-12 16-24 14 21 13 22 32 9 39-15 8-29-2-40-16',
  tiny: 'M170 264c-25-31-45-24-39-7 4 11 17 18 29 24-19 3-20 20-6 24 16 5 29-7 39-19m167-22c25-31 45-24 39-7-4 11-17 18-29 24 19 3 20 20 6 24-16 5-29-7-39-19',
  bat: 'M171 264c-37-48-59-38-49-14 6 14 22 23 37 31-23 6-24 28-7 33 19 6 35-11 47-27m159-23c37-48 59-38 49-14-6 14-22 23-37 31 23 6 24 28 7 33-19 6-35-11-47-27',
};
const TOP = {
  'curved-horns': 'M192 153c-27-33-9-56 18-34 12 10 8 24 2 32m96 2c27-33 9-56-18-34-12 10-8 24-2 32',
  'pointy-ears': 'M175 169 161 108l54 35m153 26 14-61-54 35',
  'two-horns': 'M206 141c-15-48 3-71 22-32l12 29m42 3c15-48-3-71-22-32l-12 29',
};
const LEGS = {
  springy: 'M219 381c-16 18 12 20-4 36s12 18-5 34m94-70c16 18-12 20 4 36s-12 18 5 34',
  long: 'M222 381v63m76-63v63', stumpy: 'M222 381v44m76-44v44', many: 'M222 381v44m76-44v44',
};
const MOUTH = {
  smile: '<path d="M231 310q29 29 58 0" fill="none" stroke-width="6"/>',
  frown: '<path d="M233 326q27-26 54 0" fill="none" stroke-width="6"/>',
  wobbly: '<path d="M228 316q8-11 16 0t16 0 16 0 16 0" fill="none" stroke-width="6"/>',
  toothy: '<path d="M223 300q37 44 74 0v15q-37 26-74 0Z" fill="#fffdf8" stroke-width="3"/><path d="M244 304v13m16-13v13" fill="none" stroke="#a4a49a" stroke-width="2"/>',
  tongue: '<path d="M231 302q29 28 58 0v11q-29 24-58 0Z" fill="#fffdf8" stroke-width="3"/><path d="M250 315q15-2 18 10 1 11-10 11-12-3-8-21Z" fill="#D98591" stroke-width="2"/>',
  surprised: '<ellipse cx="260" cy="313" rx="14" ry="20" fill="#fffdf8" stroke-width="3"/>',
};
const EXTRA = {
  glasses: '<g fill="none" stroke="#52665B" stroke-width="5"><circle cx="222" cy="245" r="23"/><circle cx="298" cy="245" r="23"/><path d="M245 244h30"/></g>',
  crown: `<path d="m214 145 5-39 27 23 15-35 16 35 28-23 5 39Z" fill="#E4C16C" stroke="${INK}" stroke-linejoin="round" stroke-width="3"/>`,
  bow: `<g fill="#D98569" stroke="${INK}" stroke-width="3"><path d="M339 180c26-20 42-14 35 4-5 12-23 15-35 12m0 0c-26 20-42 14-35-4 5-12 23-15 35-12Z"/><circle cx="339" cy="190" r="6" fill="#E4C16C"/></g>`,
  scarf: `<path d="M188 345q72 34 144 0l-7 26q-65 28-130 0Z" fill="#D98569" stroke="${INK}" stroke-width="3"/>`,
};
const MARKS = {
  freckles: `<g fill="${INK}" opacity=".62"><circle cx="193" cy="290" r="3"/><circle cx="207" cy="297" r="3"/><circle cx="327" cy="290" r="3"/><circle cx="313" cy="297" r="3"/></g>`,
  cheeks: '<g fill="#D98591" opacity=".62"><ellipse cx="194" cy="286" rx="16" ry="8"/><ellipse cx="326" cy="286" rx="16" ry="8"/></g>',
  sparkles: '<g fill="#fffdf8" font-family="sans-serif" font-size="30" font-weight="700"><text x="164" y="220">✦</text><text x="342" y="300">✧</text><text x="322" y="190">✦</text></g>',
};

function arms(kind, c) {
  if (kind === 'none') return '';
  if (kind === 'tentacles') return `<path d="M174 289c-33 10-44 24-39 43m39-27c-32 17-31 32-23 43m202-59c33 10 44 24 39 43m-39-27c32 17 31 32 23 43" fill="none" stroke="${c}" stroke-linecap="round" stroke-width="14"/>`;
  const long = kind === 'long'; const [lx, rx, y] = long ? [144, 376, 356] : [157, 363, 334];
  const hand = kind === 'fluffy' ? ['#fffdf8', 13] : [c, 11];
  return `<path d="${long ? 'M174 284c-38 24-42 52-30 72M346 284c38 24 42 52 30 72' : 'M177 292c-26 13-31 29-20 42M343 292c26 13 31 29 20 42'}" fill="none" stroke="${c}" stroke-linecap="round" stroke-width="${long ? 18 : 23}"/>
    <g fill="${hand[0]}" stroke="${INK}" stroke-width="2"><circle cx="${lx}" cy="${y}" r="${hand[1]}"/><circle cx="${rx}" cy="${y}" r="${hand[1]}"/></g>`;
}

function eyes(kind) {
  const xs = kind === 'none' ? [] : kind === 'three' ? [205, 260, 315] : [222, 298];
  const y = kind === 'three' ? 230 : 245; const wide = kind === 'wide';
  return xs.map((x, i) => (kind === 'sleepy' || (kind === 'wink' && i === 1) ? bent(x, y)
    : `<ellipse cx="${x}" cy="${y}" fill="#fffdf8" rx="${wide ? 19 : 14}" ry="${wide ? 22 : 17}" stroke-width="2"/><circle cx="${x + 2}" cy="${y + 3}" r="6" fill="#40574c" stroke="none"/><circle cx="${x + 4}" cy="${y + 1}" r="2" fill="#fffdf8" stroke="none"/>`)).join('');
}

let clip = 0;
// get(partId) returns the chosen option's index, or nothing for the default.
export function monsterSVG(get, label = '') {
  const d = Object.fromEntries(PARTS.map((p) => [p.id, p.options[chosen(p, get)].v]));
  const c = d.color; const id = `mc${++clip}`;
  const pattern = {
    none: '',
    spots: SPOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#fffdf8"/>`).join(''),
    stripes: '<path d="M133 210h260m-270 52h270m-260 52h250m-230 52h210" fill="none" stroke="#fffdf8" stroke-width="16"/>',
    stars: SPOTS.map(([x, y]) => `<path d="m${x} ${y - 12} 4 9 10 2-7 7 2 10-9-5-9 5 2-10-7-7 10-2Z" fill="#fffdf8"/>`).join(''),
  }[d.pattern];
  return `<svg viewBox="0 0 520 520" xmlns="http://www.w3.org/2000/svg" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
    <rect width="520" height="520" fill="${d.back}"/>
    <circle cx="84" cy="96" r="28" fill="#fffdf8" opacity=".42"/><circle cx="438" cy="416" r="38" fill="#fffdf8" opacity=".38"/>
    <path d="M105 398c66-30 243-30 310 0" fill="none" stroke="#fffdf8" stroke-linecap="round" stroke-width="5" opacity=".65"/>
    ${d.tail === 'none' ? '' : `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-width="19"><path d="${TAIL[d.tail]}"/>${TAIL_TIP[d.tail] ? TAIL_TIP[d.tail](c) : ''}</g>`}
    ${d.wings === 'none' ? '' : `<path d="${WINGS[d.wings]}" fill="${d.wings === 'feather' ? '#F0D98A' : c}" stroke="${INK}" stroke-linejoin="round" stroke-width="3"/>`}
    ${d.legs === 'none' ? '' : `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-width="${d.legs === 'long' ? 20 : 23}">${d.legs === 'many' ? '<path d="M211 380 188 432m117-52 23 52"/>' : ''}<path d="${LEGS[d.legs]}"/><path d="M205 443c8 5 19 5 27 0m55 0c8 5 19 5 27 0"/></g>`}
    ${d.top === 'none' ? '' : d.top === 'round-ears'
    ? `<g fill="${c}" stroke="${INK}" stroke-width="3"><circle cx="177" cy="159" r="23"/><circle cx="343" cy="159" r="23"/></g><g fill="#E5AA9D"><circle cx="177" cy="159" r="10"/><circle cx="343" cy="159" r="10"/></g>`
    : `<path d="${TOP[d.top]}" fill="${d.top === 'pointy-ears' ? c : '#E5AA6D'}" stroke="${INK}" stroke-linejoin="round" stroke-width="3"/>`}
    ${arms(d.arms, c)}
    <clipPath id="${id}"><path d="${BODY[d.body]}"/></clipPath>
    <path d="${BODY[d.body]}" fill="${c}" stroke="${INK}" stroke-width="4"/>
    <g clip-path="url(#${id})" opacity=".4">${pattern}</g>
    <g stroke="#40574c" stroke-linecap="round" stroke-linejoin="round">${eyes(d.eyes)}${MOUTH[d.mouth] || ''}</g>
    ${MARKS[d.marks] || ''}${EXTRA[d.extra] || ''}
  </svg>`;
}
