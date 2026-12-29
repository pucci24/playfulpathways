import type { Scene } from 'phaser'

export function generatePlaceholderTextures(scene: Scene): void {
  const canvas = document.createElement('canvas')

  const addTexture = (
    key: string,
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ): void => {
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, width, height)
    draw(ctx)
    scene.textures.addCanvas(key, canvas)
  }

  addTexture('board-bg', 960, 640, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 960, 640)
    gradient.addColorStop(0, '#e8f5f0')
    gradient.addColorStop(0.5, '#f0f7f2')
    gradient.addColorStop(1, '#e2efe8')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 960, 640)
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = `rgba(100, 150, 130, ${0.02 + Math.random() * 0.03})`
      ctx.fillRect(Math.random() * 960, Math.random() * 640, 2, 2)
    }
    const vignette = ctx.createRadialGradient(480, 320, 100, 480, 320, 500)
    vignette.addColorStop(0, 'rgba(255,255,255,0)')
    vignette.addColorStop(1, 'rgba(60, 90, 80, 0.08)')
    ctx.fillStyle = vignette
    ctx.fillRect(0, 0, 960, 640)
  })

  addTexture('board-path', 960, 640, (ctx) => {
    ctx.fillStyle = '#c7e3d8'
    ctx.beginPath()
    ctx.moveTo(40, 600)
    ctx.quadraticCurveTo(200, 580, 300, 520)
    ctx.quadraticCurveTo(420, 440, 520, 380)
    ctx.quadraticCurveTo(640, 300, 720, 260)
    ctx.quadraticCurveTo(820, 220, 900, 140)
    ctx.lineTo(940, 160)
    ctx.quadraticCurveTo(860, 180, 760, 240)
    ctx.quadraticCurveTo(640, 320, 520, 400)
    ctx.quadraticCurveTo(400, 480, 280, 540)
    ctx.quadraticCurveTo(160, 600, 80, 620)
    ctx.lineTo(40, 600)
    ctx.fill()
    ctx.strokeStyle = '#b8d6c8'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.shadowColor = 'rgba(0,0,0,0.12)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetX = 4
    ctx.shadowOffsetY = 4
    ctx.fillStyle = '#c7e3d8'
    ctx.fill()
    ctx.shadowColor = 'transparent'
  })

  const zoneColors: Record<string, string> = {
    calm: '#8fd3a8',
    happy: '#f0b6ce',
    sad: '#9fb6d6',
    scared: '#9fa6d6',
    angry: '#e6a68c',
    excited: '#e8d2b5',
    shy: '#d4a5a5',
  }

  Object.entries(zoneColors).forEach(([zone, color]) => {
    addTexture(`zone-${zone}`, 78, 78, (ctx) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(39, 39, 36, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.globalAlpha = 0.35
      ctx.beginPath()
      ctx.arc(26, 26, 24, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.strokeStyle = color
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(39, 39, 32, 0, Math.PI * 2)
      ctx.stroke()
    })

    addTexture(`zone-${zone}-locked`, 78, 78, (ctx) => {
      ctx.fillStyle = '#8a9a90'
      ctx.beginPath()
      ctx.arc(39, 39, 36, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.globalAlpha = 0.25
      ctx.beginPath()
      ctx.arc(26, 26, 24, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 24px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('🔒', 39, 39)
    })
  })

  canvas.remove()
}

export function addGamePieceTexture(scene: Scene): void {
  const canvas = document.createElement('canvas')
  canvas.width = 42
  canvas.height = 52
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 42, 52)
  ctx.fillStyle = '#2d6a4f'
  ctx.beginPath()
  ctx.roundRect(6, 14, 30, 34, 10)
  ctx.fill()
  ctx.fillStyle = '#e8d2b5'
  ctx.beginPath()
  ctx.ellipse(21, 34, 10, 12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(15, 20, 7, 0, Math.PI * 2)
  ctx.arc(27, 20, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#2d6a4f'
  ctx.beginPath()
  ctx.arc(15, 20, 3, 0, Math.PI * 2)
  ctx.arc(27, 20, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a3a30'
  ctx.beginPath()
  ctx.arc(21, 30, 6, 0, Math.PI)
  ctx.fill()
  scene.textures.addCanvas('game-piece', canvas)
  canvas.remove()
}

export function addDiceTextures(scene: Scene): void {
  const canvas = document.createElement('canvas')
  const drawFace = (face: number) => {
    canvas.width = 52
    canvas.height = 52
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, 52, 52)
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.roundRect(2, 2, 48, 48, 8)
    ctx.fill()
    ctx.strokeStyle = '#c7e3d8'
    ctx.lineWidth = 3
    ctx.stroke()
    const dotPositions: [number, number][] = [
      [26, 26], [14, 14], [38, 38], [14, 38], [38, 14], [14, 26], [38, 26],
    ]
    ctx.fillStyle = '#2d6a4f'
    const dots =
      face === 1
        ? [dotPositions[0]]
        : face === 2
          ? [dotPositions[1], dotPositions[2]]
          : face === 3
            ? [dotPositions[0], dotPositions[1], dotPositions[2]]
            : face === 4
              ? [dotPositions[1], dotPositions[2], dotPositions[3], dotPositions[4]]
              : face === 5
                ? [dotPositions[0], dotPositions[1], dotPositions[2], dotPositions[3], dotPositions[4]]
                : [dotPositions[0], dotPositions[1], dotPositions[2], dotPositions[3], dotPositions[4], dotPositions[5]]
    dots.forEach(([x, y]) => {
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fill()
    })
    scene.textures.addCanvas(`dice-${face}`, canvas)
  }
  for (let face = 1; face <= 6; face++) drawFace(face)
  canvas.remove()
}

export function addSkillCardTextures(scene: Scene): void {
  const canvas = document.createElement('canvas')
  const skillColors: Record<string, string> = {
    stop: '#d67a6b',
    breathing: '#6ecb63',
    grounding: '#8a6fb8',
    'self-soothing': '#f0b6ce',
    'opposite-action': '#7aa2d6',
    'ask-for-help': '#8fd3a8',
  }
  const icons: Record<string, string> = {
    stop: '⊶',
    breathing: '◯',
    grounding: '✦',
    'self-soothing': '♥',
    'opposite-action': '↩',
    'ask-for-help': '☎',
  }
  Object.entries(skillColors).forEach(([category, color]) => {
    canvas.width = 130
    canvas.height = 170
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, 130, 170)
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.roundRect(2, 2, 126, 166, 12)
    ctx.fill()
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(6, 6, 118, 44, 10)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 28px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(icons[category] || '✦', 65, 28)
    ctx.fillStyle = '#2d6a4f'
    ctx.globalAlpha = 0.3
    ctx.font = '10px sans-serif'
    ctx.fillText(category, 65, 150)
    ctx.globalAlpha = 1
    scene.textures.addCanvas(`skill-card-${category}`, canvas)

    // Locked version
    ctx.clearRect(0, 0, 130, 170)
    ctx.fillStyle = '#8a9a90'
    ctx.beginPath()
    ctx.roundRect(2, 2, 126, 166, 12)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.globalAlpha = 0.25
    ctx.font = 'bold 32px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('🔒', 65, 90)
    ctx.globalAlpha = 1
    scene.textures.addCanvas(`skill-card-${category}-locked`, canvas)
  })
  canvas.remove()
}

export function addScenarioCardTexture(scene: Scene): void {
  const canvas = document.createElement('canvas')
  canvas.width = 160
  canvas.height = 200
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 160, 200)
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.roundRect(2, 2, 156, 196, 14)
  ctx.fill()
  ctx.strokeStyle = '#c7e3d8'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.fillStyle = '#f0f7f2'
  ctx.beginPath()
  ctx.roundRect(12, 12, 136, 110, 10)
  ctx.fill()
  ctx.fillStyle = '#2d6a4f'
  ctx.globalAlpha = 0.2
  ctx.font = '11px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('Illustration', 80, 70)
  ctx.globalAlpha = 1
  scene.textures.addCanvas('scenario-card', canvas)
  canvas.remove()
}

export function addBodyOutlineTexture(scene: Scene): void {
  const canvas = document.createElement('canvas')
  canvas.width = 120
  canvas.height = 160
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 120, 160)
  ctx.fillStyle = '#e8eadf'
  ctx.strokeStyle = '#2d6a4f'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(60, 22, 18, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(42, 38, 36, 80, 12)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(28, 46, 14, 40, 7)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(78, 46, 14, 40, 7)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(46, 112, 14, 44, 7)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(80, 112, 14, 44, 7)
  ctx.fill()
  ctx.stroke()
  scene.textures.addCanvas('body-outline', canvas)
  canvas.remove()
}

export function addSensationZoneTextures(scene: Scene): void {
  const sensationZones: Record<string, { x: number; y: number; w: number; h: number }> = {
    head: { x: 42, y: 6, w: 36, h: 32 },
    chest: { x: 48, y: 52, w: 24, h: 30 },
    stomach: { x: 48, y: 84, w: 24, h: 28 },
    hands: { x: 26, y: 52, w: 18, h: 34 },
    legs: { x: 44, y: 112, w: 32, h: 44 },
    throat: { x: 52, y: 38, w: 16, h: 16 },
  }
  Object.entries(sensationZones).forEach(([key, zone]) => {
    const canvas = document.createElement('canvas')
    canvas.width = zone.w
    canvas.height = zone.h
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, zone.w, zone.h)
    ctx.fillStyle = '#d67a6b'
    ctx.globalAlpha = 0
    ctx.fillRect(0, 0, zone.w, zone.h)
    scene.textures.addCanvas(`sensation-${key}`, canvas)
    canvas.remove()
  })
}

export function addTokenBadgeTexture(scene: Scene): void {
  const canvas = document.createElement('canvas')
  canvas.width = 34
  canvas.height = 34
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 34, 34)
  ctx.fillStyle = '#f0b6ce'
  ctx.beginPath()
  ctx.arc(17, 17, 16, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#d67a6b'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 18px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('✦', 17, 17)
  scene.textures.addCanvas('token-badge', canvas)
  canvas.remove()
}

export function addButtonTextures(scene: Scene): void {
  const canvas = document.createElement('canvas')
  canvas.width = 220
  canvas.height = 56
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 220, 56)
  ctx.fillStyle = '#2d6a4f'
  ctx.beginPath()
  ctx.roundRect(0, 0, 220, 56, 14)
  ctx.fill()
  ctx.strokeStyle = '#1a3a30'
  ctx.lineWidth = 2
  ctx.stroke()
  scene.textures.addCanvas('button-primary', canvas)
  canvas.remove()

  canvas.width = 220
  canvas.height = 56
  const ctx2 = canvas.getContext('2d')!
  ctx2.clearRect(0, 0, 220, 56)
  ctx2.fillStyle = '#e8d2b5'
  ctx2.beginPath()
  ctx2.roundRect(0, 0, 220, 56, 14)
  ctx2.fill()
  ctx2.strokeStyle = '#c7a88c'
  ctx2.lineWidth = 2
  ctx2.stroke()
  scene.textures.addCanvas('button-secondary', canvas)
  canvas.remove()
}
