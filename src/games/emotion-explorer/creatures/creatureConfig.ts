import type { CreaturePartDefinition } from '../types'

/** Parts a player can put on their creature. Locked ones are earned by exploring. */
export const CREATURE_PARTS: CreaturePartDefinition[] = [
  // Bodies
  {
    id: 'round',
    category: 'body',
    label: 'Round Body',
    unlocked: true,
    default: true,
  },
  {
    id: 'plump',
    category: 'body',
    label: 'Plump Body',
    unlocked: false,
  },
  // Bellies
  {
    id: 'oval',
    category: 'belly',
    label: 'Oval Belly',
    unlocked: true,
    default: true,
  },
  {
    id: 'patch',
    category: 'belly',
    label: 'Patch Belly',
    unlocked: false,
  },
  // Eyes
  {
    id: 'big',
    category: 'eyes',
    label: 'Big Eyes',
    unlocked: true,
    default: true,
  },
  {
    id: 'sleepy',
    category: 'eyes',
    label: 'Sleepy Eyes',
    unlocked: false,
  },
  // Mouths
  {
    id: 'smile',
    category: 'mouth',
    label: 'Smile',
    unlocked: true,
    default: true,
  },
  {
    id: 'small',
    category: 'mouth',
    label: 'Small Smile',
    unlocked: false,
  },
  // Ears
  {
    id: 'round',
    category: 'ears',
    label: 'Round Ears',
    unlocked: true,
    default: true,
  },
  {
    id: 'pointy',
    category: 'ears',
    label: 'Pointy Ears',
    unlocked: false,
  },
  // Accessories
  {
    id: 'none',
    category: 'accessory',
    label: 'None',
    unlocked: true,
    default: true,
  },
  {
    id: 'bow',
    category: 'accessory',
    label: 'Bow',
    unlocked: false,
  },
]

/** Returns all part definitions for a given category. */
export function getPartsByCategory(
  category: CreaturePartDefinition['category'],
): CreaturePartDefinition[] {
  return CREATURE_PARTS.filter((part) => part.category === category)
}

/** Returns a part definition by id. */
export function getPartById(id: string): CreaturePartDefinition | undefined {
  return CREATURE_PARTS.find((part) => part.id === id)
}

/** Parts handed out in this order, one for each new activity finished. */
export const REWARD_ORDER = ['patch', 'pointy', 'sleepy', 'bow', 'small', 'plump']

/** Creature colors are always available; they aren't something to earn. */
export const BODY_COLORS = ['#6fae8c', '#7aa2d6', '#a98fd0', '#e08a78', '#e9b75e', '#e79bbb', '#8c9a90']
