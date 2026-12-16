
export interface TextSamplePoint {
  x: number
  y: number
}

export interface TextSamplerOptions {
  width: number
  height: number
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
      fontSize = 120,
      fontFamily = 'Arial',
      fontWeight = '700',
      sampleGap = 5,
    } = options

    if (!text.trim() || width <= 0 || height <= 0 || sampleGap < 1) {
      return []
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d')

    if (!context) {
      throw new Error('Canvas 2D context is not supported')
    }

    context.fillStyle = '#ffffff'
    context.textAlign = 'center'
    context.textBaseline = 'middle'

    const maxWidth = width * 0.9
    const maxHeight = height * 0.7

    let currentFontSize = fontSize

    context.font = `${fontWeight} ${currentFontSize}px ${fontFamily}`

    const metrics = context.measureText(text)

    const textWidth = metrics.width
    const textHeight =
      metrics.actualBoundingBoxAscent +
      metrics.actualBoundingBoxDescent

    const scale = Math.min(
      1,
      maxWidth / textWidth,
      maxHeight / textHeight,
    )

    currentFontSize *= scale

    context.font = `${fontWeight} ${currentFontSize}px ${fontFamily}`
    context.fillText(text, width / 2, height / 2)

    const imageData = context.getImageData(0, 0, width, height)
    const points: TextSamplePoint[] = []

    for (let y = 0; y < height; y += sampleGap) {
      for (let x = 0; x < width; x += sampleGap) {
        const index = (y * width + x) * 4
        const alpha = imageData.data[index + 3]

        if (alpha > 128) {
          points.push({ x, y })
        }
      }
    }

    return points
  }
}
