export function artworkTint(image) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 24
  const context = canvas.getContext('2d')
  if (!context) return null

  try {
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    const totals = [0, 0, 0]
    let weightSum = 0

    for (let index = 0; index < data.length; index += 4) {
      const red = data[index], green = data[index + 1], blue = data[index + 2]
      const highest = Math.max(red, green, blue)
      const saturation = highest - Math.min(red, green, blue)
      const weight = (data[index + 3] / 255) * (0.25 + saturation / 255)
      totals[0] += red * weight
      totals[1] += green * weight
      totals[2] += blue * weight
      weightSum += weight
    }

    if (!weightSum) return null
    // Retain more cover color while keeping white controls readable on the brightest artwork.
    const tint = totals.map(total => Math.round(32 + (total / weightSum) * 0.33))
    return `rgb(${tint.join(' ')})`
  } catch {
    return null
  }
}
