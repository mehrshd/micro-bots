export interface PortraitSamplePoint {
  x: number
  y: number
  brightness: number
}

export interface PortraitSamplerOptions {
  width: number
  height: number
  offsetX?: number
  offsetY?: number
  sampleGap?: number
  brightnessThreshold?: number
}

export class PortraitSampler {
  static sample(
    image: HTMLImageElement,
    options: PortraitSamplerOptions,
  ): PortraitSamplePoint[] {
    const {
      width,
      height,
      offsetX = 0,
      offsetY = 0,
      sampleGap = 4,
      brightnessThreshold = 45,
    } = options

    if (
      !image.complete ||
      image.naturalWidth === 0 ||
      width <= 0 ||
      height <= 0 ||
      sampleGap < 1
    ) {
      return []
    }

    const step = Math.max(1, Math.round(sampleGap))
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width)
    canvas.height = Math.ceil(height)

    const context = canvas.getContext('2d')
    if (!context) {
      throw new Error('Canvas 2D context is not supported')
    }

    const scale = Math.max(
      width / image.naturalWidth,
      height / image.naturalHeight,
    )

    const drawWidth = image.naturalWidth * scale
    const drawHeight = image.naturalHeight * scale

    context.drawImage(
      image,
      (width - drawWidth) / 2,
      (height - drawHeight) / 2,
      drawWidth,
      drawHeight,
    )

    const imageData = context.getImageData(
      0,
      0,
      canvas.width,
      canvas.height,
    )

    const points: PortraitSamplePoint[] = []

    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        const index = (y * canvas.width + x) * 4

        const red = imageData.data[index]
        const green = imageData.data[index + 1]
        const blue = imageData.data[index + 2]
        const alpha = imageData.data[index + 3]

        if (alpha === 0) continue

        const brightness =
          0.299 * red +
          0.587 * green +
          0.114 * blue

        if (brightness < brightnessThreshold) continue

        points.push({
          x: x + offsetX,
          y: y + offsetY,
          brightness: brightness / 255,
        })
      }
    }

    return points
  }
}
