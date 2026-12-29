import {
  useCallback,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  DRAWING_HEIGHT,
  DRAWING_WIDTH,
  type DrawingMark,
  type DrawingPoint,
  type DrawingTool,
} from './drawingTypes'

export interface DrawingCanvasHandle {
  undo: () => void
  redo: () => void
  clear: () => void
  replaceMarks: (marks: DrawingMark[]) => void
  toPng: () => Promise<Blob | null>
}

interface DrawingCanvasProps {
  tool: DrawingTool
  color: string
  size: number
  sticker: string
  onHistoryChange: (canUndo: boolean, canRedo: boolean) => void
  onMarksChange?: (marks: DrawingMark[]) => void
}

function drawStar(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
) {
  context.beginPath()
  for (let point = 0; point < 10; point += 1) {
    const radius = point % 2 === 0 ? outerRadius : outerRadius * 0.43
    const angle = -Math.PI / 2 + (point * Math.PI) / 5
    const nextX = x + Math.cos(angle) * radius
    const nextY = y + Math.sin(angle) * radius
    if (point === 0) context.moveTo(nextX, nextY)
    else context.lineTo(nextX, nextY)
  }
  context.closePath()
}

function drawMark(context: CanvasRenderingContext2D, mark: DrawingMark) {
  const firstPoint = mark.points[0]
  if (!firstPoint) return

  const lastPoint = mark.points[mark.points.length - 1] ?? firstPoint
  context.save()
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.strokeStyle = mark.tool === 'eraser' ? '#fffdf8' : mark.color
  context.fillStyle = mark.tool === 'eraser' ? '#fffdf8' : mark.color
  context.globalAlpha =
    mark.tool === 'marker' ? 0.38 : mark.tool === 'colored-pencil' ? 0.68 : 1

  const lineWidth =
    mark.tool === 'marker' || mark.tool === 'paintbrush'
      ? mark.size * 2.4
      : mark.tool === 'crayon'
        ? mark.size * 1.65
        : mark.size
  context.lineWidth = lineWidth

  if (mark.tool === 'paintbrush') {
    context.shadowColor = mark.color
    context.shadowBlur = mark.size * 0.8
  }
  if (mark.tool === 'crayon') {
    context.setLineDash([mark.size * 0.72, mark.size * 0.22])
  }

  if (mark.tool === 'sticker' && mark.sticker) {
    context.globalAlpha = 1
    context.font = `${mark.size * 2.4}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(mark.sticker, firstPoint.x, firstPoint.y)
    context.restore()
    return
  }

  if (mark.tool === 'circle') {
    const radiusX = Math.max(Math.abs(lastPoint.x - firstPoint.x) / 2, 1)
    const radiusY = Math.max(Math.abs(lastPoint.y - firstPoint.y) / 2, 1)
    context.beginPath()
    context.ellipse(
      (firstPoint.x + lastPoint.x) / 2,
      (firstPoint.y + lastPoint.y) / 2,
      radiusX,
      radiusY,
      0,
      0,
      Math.PI * 2,
    )
    context.stroke()
  } else if (mark.tool === 'square') {
    context.strokeRect(
      firstPoint.x,
      firstPoint.y,
      lastPoint.x - firstPoint.x,
      lastPoint.y - firstPoint.y,
    )
  } else if (mark.tool === 'star') {
    drawStar(
      context,
      (firstPoint.x + lastPoint.x) / 2,
      (firstPoint.y + lastPoint.y) / 2,
      Math.max(Math.abs(lastPoint.x - firstPoint.x), Math.abs(lastPoint.y - firstPoint.y)) / 2,
    )
    context.stroke()
  } else {
    context.beginPath()
    context.moveTo(firstPoint.x, firstPoint.y)
    for (const point of mark.points.slice(1)) {
      context.lineTo(point.x, point.y)
    }
    if (mark.points.length === 1) {
      context.lineTo(firstPoint.x + 0.1, firstPoint.y + 0.1)
    }
    context.stroke()
  }

  context.restore()
}

function drawMarks(canvas: HTMLCanvasElement, marks: DrawingMark[]) {
  const context = canvas.getContext('2d')
  if (!context) return
  context.clearRect(0, 0, DRAWING_WIDTH, DRAWING_HEIGHT)
  context.fillStyle = '#fffdf8'
  context.fillRect(0, 0, DRAWING_WIDTH, DRAWING_HEIGHT)
  marks.forEach((mark) => drawMark(context, mark))
}

const DrawingCanvas = forwardRef<DrawingCanvasHandle, DrawingCanvasProps>(
  function DrawingCanvas(
    { tool, color, size, sticker, onHistoryChange, onMarksChange },
    forwardedRef,
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const activeMarkRef = useRef<DrawingMark | null>(null)
    const activePointerRef = useRef<number | null>(null)
    const [marks, setMarks] = useState<DrawingMark[]>([])
    const [redoMarks, setRedoMarks] = useState<DrawingMark[]>([])

    useEffect(() => {
      const canvas = canvasRef.current
      if (canvas) drawMarks(canvas, marks)
      onHistoryChange(marks.length > 0, redoMarks.length > 0)
    }, [marks, redoMarks, onHistoryChange])

    const undo = useCallback(() => {
      const lastMark = marks[marks.length - 1]
      if (!lastMark) return
      const nextMarks = marks.slice(0, -1)
      setMarks(nextMarks)
      setRedoMarks([lastMark, ...redoMarks])
      onMarksChange?.(nextMarks)
    }, [marks, onMarksChange, redoMarks])

    const redo = useCallback(() => {
      const nextMark = redoMarks[0]
      if (!nextMark) return
      const nextMarks = [...marks, nextMark]
      setMarks(nextMarks)
      setRedoMarks(redoMarks.slice(1))
      onMarksChange?.(nextMarks)
    }, [marks, onMarksChange, redoMarks])

    const clear = useCallback(() => {
      activeMarkRef.current = null
      activePointerRef.current = null
      setMarks([])
      setRedoMarks([])
      onMarksChange?.([])
    }, [onMarksChange])

    const replaceMarks = useCallback((nextMarks: DrawingMark[]) => {
      activeMarkRef.current = null
      activePointerRef.current = null
      setMarks(nextMarks)
      setRedoMarks([])
    }, [])

    const toPng = useCallback(
      () =>
        new Promise<Blob | null>((resolve) => {
          const canvas = canvasRef.current
          if (!canvas) {
            resolve(null)
            return
          }
          canvas.toBlob(resolve, 'image/png')
        }),
      [],
    )

    useImperativeHandle(
      forwardedRef,
      () => ({ undo, redo, clear, replaceMarks, toPng }),
      [clear, redo, replaceMarks, toPng, undo],
    )

    const pointFromEvent = (
      event: ReactPointerEvent<HTMLCanvasElement>,
    ): DrawingPoint => {
      const rect = event.currentTarget.getBoundingClientRect()
      return {
        x: ((event.clientX - rect.left) / rect.width) * DRAWING_WIDTH,
        y: ((event.clientY - rect.top) / rect.height) * DRAWING_HEIGHT,
      }
    }

    const startMark = (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      activePointerRef.current = event.pointerId

      const mark: DrawingMark = {
        tool,
        color,
        size,
        points: [pointFromEvent(event)],
        ...(tool === 'sticker' ? { sticker } : {}),
      }

      if (tool === 'sticker') {
        const nextMarks = [...marks, mark]
        setMarks(nextMarks)
        setRedoMarks([])
        onMarksChange?.(nextMarks)
        activePointerRef.current = null
        return
      }

      activeMarkRef.current = mark
      const canvas = canvasRef.current
      if (canvas) drawMarks(canvas, [...marks, mark])
    }

    const moveMark = (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (activePointerRef.current !== event.pointerId) return
      const activeMark = activeMarkRef.current
      const canvas = canvasRef.current
      if (!activeMark || !canvas) return

      const updatedMark = {
        ...activeMark,
        points: [...activeMark.points, pointFromEvent(event)],
      }
      activeMarkRef.current = updatedMark
      drawMarks(canvas, [...marks, updatedMark])
    }

    const finishMark = (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (activePointerRef.current !== event.pointerId) return
      const activeMark = activeMarkRef.current
      activeMarkRef.current = null
      activePointerRef.current = null
      if (activeMark) {
        const finalPoint = pointFromEvent(event)
        const previousPoint = activeMark.points[activeMark.points.length - 1]
        const points =
          previousPoint &&
          previousPoint.x === finalPoint.x &&
          previousPoint.y === finalPoint.y
            ? activeMark.points
            : [...activeMark.points, finalPoint]
        const nextMarks = [...marks, { ...activeMark, points }]
        setMarks(nextMarks)
        setRedoMarks([])
        onMarksChange?.(nextMarks)
      }
    }

    return (
      <canvas
        aria-label="Interactive drawing canvas"
        className="drawing-canvas"
        height={DRAWING_HEIGHT}
        onPointerCancel={finishMark}
        onPointerDown={startMark}
        onPointerMove={moveMark}
        onPointerUp={finishMark}
        ref={canvasRef}
        width={DRAWING_WIDTH}
      />
    )
  },
)

export default DrawingCanvas
