export const DRAWING_WIDTH = 1400
export const DRAWING_HEIGHT = 900

export const DRAWING_TOOLS = [
  { value: 'pencil', label: 'Pencil', icon: '✎' },
  { value: 'colored-pencil', label: 'Colored pencil', icon: '◈' },
  { value: 'marker', label: 'Marker', icon: '▰' },
  { value: 'paintbrush', label: 'Paintbrush', icon: '◒' },
  { value: 'crayon', label: 'Crayon', icon: '✿' },
  { value: 'eraser', label: 'Eraser', icon: '▱' },
  { value: 'circle', label: 'Circle', icon: '○' },
  { value: 'square', label: 'Square', icon: '□' },
  { value: 'star', label: 'Star', icon: '☆' },
  { value: 'sticker', label: 'Sticker', icon: '✦' },
] as const

export type DrawingTool = (typeof DRAWING_TOOLS)[number]['value']

export interface DrawingPoint {
  x: number
  y: number
}

export interface DrawingMark {
  tool: DrawingTool
  color: string
  size: number
  points: DrawingPoint[]
  sticker?: string
}

export const DRAWING_COLORS = [
  '#263E3A',
  '#687C70',
  '#9FB7A5',
  '#D98569',
  '#E5AA6D',
  '#F0D98A',
  '#B7A1CA',
  '#7C91BC',
  '#7BB6B3',
  '#E995A2',
  '#CC7080',
  '#8D658E',
  '#78655A',
  '#C3B5A2',
  '#D6D9D2',
  '#FFFFFF',
] as const

export const DRAWING_STICKERS = ['✿', '✦', '☀', '☁', '♡', '✳', '☾', '❋']
