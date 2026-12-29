import type { CreaturePartDefinition } from '../types'

/**
 * Default creature customization parts.
 *
 * These are placeholder definitions that drive the creature system's
 * customization slots. Actual textures are generated programmatically
 * in BootScene so Phase 0 has no external asset dependencies.
 */
export const CREATURE_PARTS: CreaturePartDefinition[] = [
  // Bodies
  {
    id: 'round',
    category: 'body',
    label: 'Round Body',
    textureKey: 'body-round',
    tint: 0x2d6a4f,
    unlocked: true,
    default: true,
  },
  {
    id: 'plump',
    category: 'body',
    label: 'Plump Body',
    textureKey: 'body-plump',
    tint: 0x8fa796,
    unlocked: false,
  },
  // Bellies
  {
    id: 'oval',
    category: 'belly',
    label: 'Oval Belly',
    textureKey: 'belly-oval',
    tint: 0xe8d2b5,
    unlocked: true,
    default: true,
  },
  {
    id: 'patch',
    category: 'belly',
    label: 'Patch Belly',
    textureKey: 'belly-patch',
    tint: 0xf0b6ce,
    unlocked: false,
  },
  // Eyes
  {
    id: 'big',
    category: 'eyes',
    label: 'Big Eyes',
    textureKey: 'eyes-big',
    tint: 0xffffff,
    unlocked: true,
    default: true,
  },
  {
    id: 'sleepy',
    category: 'eyes',
    label: 'Sleepy Eyes',
    textureKey: 'eyes-sleepy',
    tint: 0xe8eadf,
    unlocked: false,
  },
  // Mouths
  {
    id: 'smile',
    category: 'mouth',
    label: 'Smile',
    textureKey: 'mouth-smile',
    tint: 0x2d6a4f,
    unlocked: true,
    default: true,
  },
  {
    id: 'small',
    category: 'mouth',
    label: 'Small Smile',
    textureKey: 'mouth-small',
    tint: 0x2d6a4f,
    unlocked: false,
  },
  // Ears
  {
    id: 'round',
    category: 'ears',
    label: 'Round Ears',
    textureKey: 'ears-round',
    tint: 0x2d6a4f,
    unlocked: true,
    default: true,
  },
  {
    id: 'pointy',
    category: 'ears',
    label: 'Pointy Ears',
    textureKey: 'ears-pointy',
    tint: 0x2d6a4f,
    unlocked: false,
  },
  // Accessories
  {
    id: 'none',
    category: 'accessory',
    label: 'None',
    textureKey: 'accessory-none',
    unlocked: true,
    default: true,
  },
  {
    id: 'bow',
    category: 'accessory',
    label: 'Bow',
    textureKey: 'accessory-bow',
    tint: 0xf0b6ce,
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
