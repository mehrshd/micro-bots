export interface TextSamplePoint {
  x: number
  y: number
}

export interface TextSamplerOptions {
  width: number
  height: number
  offsetX?: number
  offsetY?: number
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  sampleGap?: number
}

export class TextSampler {
  static sample(
    text: string,
    options: TextSamplerOptions,
  ): TextSamplePoint[] {
    const {
      width,
      height,
      offsetX = 0,
      offsetY = 0,
      fontSize = 120,
      fontFamily = 'Arial',
      fontWeight = '700',
      sampleGap = 5,
    } = options

    if (!text.trim() || width <= 0 || height <= 0 || sampleGap < 1) {
      return []
    }

    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width)
    canvas.height = Math.ceil(height)

    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas 2D context is not supported')

    context.fillStyle = '#ffffff'
    context.textAlign = 'center'
    context.textBaseline = 'middle'

    let currentFontSize = fontSize
    context.font = `${fontWeight} ${currentFontSize}px ${fontFamily}`

    const metrics = context.measureText(text)
    const textWidth = metrics.width
    const textHeight =
      metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent

    if (textWidth === 0 || textHeight === 0) return []

    const scale = Math.min(
      1,
      (width * 0.95) / textWidth,
      (height * 0.9) / textHeight,
    )

    currentFontSize *= scale
    context.font = `${fontWeight} ${currentFontSize}px ${fontFamily}`
    context.fillText(text, width / 2, height / 2)

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
    const points: TextSamplePoint[] = []

    // Pixel coordinates must be integers; fractional steps caused invalid
    // typed-array indexes and missing particles in the sampled letters.
    const step = Math.max(1, Math.round(sampleGap))

    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        const index = (y * canvas.width + x) * 4

        if (imageData.data[index + 3] > 80) {
          points.push({
            x: x + offsetX,
            y: y + offsetY,
          })
        }
      }
    }

    return points
  }
}
