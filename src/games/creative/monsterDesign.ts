export const MONSTER_OPTIONS = {
  bodyShape: [
    { value: 'round', label: 'Round' },
    { value: 'tall', label: 'Tall' },
    { value: 'cloud', label: 'Cloud' },
    { value: 'angular', label: 'Angular' },
  ],
  bodyColor: [
    { value: '#83B9A5', label: 'Sea glass' },
    { value: '#A995C5', label: 'Soft violet' },
    { value: '#E79B7A', label: 'Apricot' },
    { value: '#78A8C6', label: 'Bluejay' },
    { value: '#E4C16C', label: 'Marigold' },
    { value: '#D77C91', label: 'Berry' },
    { value: '#83976F', label: 'Fern' },
    { value: '#87949A', label: 'Pebble' },
    { value: '#E2D9CA', label: 'Oat' },
  ],
  eyes: [
    { value: 'bright', label: 'Bright eyes' },
    { value: 'sleepy', label: 'Sleepy eyes' },
    { value: 'wide', label: 'Wide eyes' },
    { value: 'three', label: 'Three eyes' },
    { value: 'wink', label: 'A wink' },
    { value: 'none', label: 'No eyes' },
  ],
  mouth: [
    { value: 'smile', label: 'Small smile' },
    { value: 'toothy', label: 'Toothy grin' },
    { value: 'tongue', label: 'Tongue out' },
    { value: 'surprised', label: 'Surprised' },
    { value: 'none', label: 'No mouth' },
  ],
  arms: [
    { value: 'short', label: 'Short arms' },
    { value: 'long', label: 'Long arms' },
    { value: 'tentacles', label: 'Wiggly arms' },
    { value: 'fluffy', label: 'Fluffy arms' },
    { value: 'none', label: 'No arms' },
  ],
  legs: [
    { value: 'stumpy', label: 'Stumpy legs' },
    { value: 'long', label: 'Long legs' },
    { value: 'springy', label: 'Springy legs' },
    { value: 'many', label: 'Extra legs' },
    { value: 'none', label: 'No legs' },
  ],
  hornsEars: [
    { value: 'none', label: 'No horns or ears' },
    { value: 'round-ears', label: 'Round ears' },
    { value: 'pointy-ears', label: 'Pointy ears' },
    { value: 'curved-horns', label: 'Curved horns' },
    { value: 'two-horns', label: 'Two horns' },
  ],
  wings: [
    { value: 'none', label: 'No wings' },
    { value: 'feather', label: 'Feather wings' },
    { value: 'bat', label: 'Bat wings' },
    { value: 'tiny', label: 'Tiny wings' },
  ],
  tail: [
    { value: 'none', label: 'No tail' },
    { value: 'curly', label: 'Curly tail' },
    { value: 'spade', label: 'Spade tail' },
    { value: 'star', label: 'Star tail' },
    { value: 'striped', label: 'Striped tail' },
  ],
  accessory: [
    { value: 'none', label: 'No accessory' },
    { value: 'glasses', label: 'Glasses' },
    { value: 'crown', label: 'Crown' },
    { value: 'bow', label: 'Bow' },
    { value: 'scarf', label: 'Scarf' },
  ],
  pattern: [
    { value: 'none', label: 'No pattern' },
    { value: 'spots', label: 'Spots' },
    { value: 'stripes', label: 'Stripes' },
    { value: 'stars', label: 'Stars' },
  ],
  decoration: [
    { value: 'none', label: 'No decorations' },
    { value: 'freckles', label: 'Freckles' },
    { value: 'cheeks', label: 'Cheek marks' },
    { value: 'sparkles', label: 'Sparkles' },
  ],
  background: [
    { value: '#F3EFE4', label: 'Warm paper' },
    { value: '#E6F0EB', label: 'Soft mint' },
    { value: '#E9EAF4', label: 'Cloud blue' },
    { value: '#F4E7E1', label: 'Peach wash' },
    { value: '#F0E9F4', label: 'Lilac haze' },
    { value: '#F7F1D9', label: 'Pale sun' },
  ],
} as const

export type MonsterPart = keyof typeof MONSTER_OPTIONS
export type MonsterDesign = {
  [Part in MonsterPart]: (typeof MONSTER_OPTIONS)[Part][number]['value']
}

export const DEFAULT_MONSTER: MonsterDesign = {
  bodyShape: 'round',
  bodyColor: '#83B9A5',
  eyes: 'bright',
  mouth: 'smile',
  arms: 'short',
  legs: 'stumpy',
  hornsEars: 'round-ears',
  wings: 'none',
  tail: 'curly',
  accessory: 'none',
  pattern: 'spots',
  decoration: 'freckles',
  background: '#F3EFE4',
}

function choose<T>(choices: readonly T[]) {
  return choices[Math.floor(Math.random() * choices.length)]
}

export function randomMonster(): MonsterDesign {
  return {
    bodyShape: choose(MONSTER_OPTIONS.bodyShape).value,
    bodyColor: choose(MONSTER_OPTIONS.bodyColor).value,
    eyes: choose(MONSTER_OPTIONS.eyes).value,
    mouth: choose(MONSTER_OPTIONS.mouth).value,
    arms: choose(MONSTER_OPTIONS.arms).value,
    legs: choose(MONSTER_OPTIONS.legs).value,
    hornsEars: choose(MONSTER_OPTIONS.hornsEars).value,
    wings: choose(MONSTER_OPTIONS.wings).value,
    tail: choose(MONSTER_OPTIONS.tail).value,
    accessory: choose(MONSTER_OPTIONS.accessory).value,
    pattern: choose(MONSTER_OPTIONS.pattern).value,
    decoration: choose(MONSTER_OPTIONS.decoration).value,
    background: choose(MONSTER_OPTIONS.background).value,
  }
}
