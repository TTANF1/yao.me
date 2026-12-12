const asset = '/images/archive/spy-fingertip-v5.webp'

export const characterWidth = 192
export const characterHeight = 280

type Frame = {
  bitmap: ImageBitmap
  x: number
  y: number
  duration: number
  dispose: boolean
}

// This asset uses unblended VP8L frame rectangles. Decode each rectangle as a
// still WebP so the original, infinitely looping file can be played one shot.
export async function loadCharacterFrames(signal: AbortSignal): Promise<Frame[]> {
  const response = await fetch(asset, { signal })
  if (!response.ok) throw new Error('Archive character could not be loaded')

  const bytes = await response.arrayBuffer()
  const data = new DataView(bytes)
  const tag = (offset: number) => data.getUint32(offset)
  const uint24 = (offset: number) => data.getUint16(offset, true) + data.getUint8(offset + 2) * 65536
  const frames: Frame[] = []

  try {
    for (let offset = 12; offset + 8 <= data.byteLength;) {
      const size = data.getUint32(offset + 4, true)
      const start = offset + 8
      const end = start + size
      if (end > data.byteLength) throw new Error('Incomplete archive character')
      if (tag(offset) === 0x414e4d46) { // ANMF
        if (size < 24) throw new Error('Incomplete archive character frame')
        const flags = data.getUint8(start + 15)
        const payload = start + 16
        if (!(flags & 2) || tag(payload) !== 0x5650384c) { // VP8L
          throw new Error('Unexpected archive character frame format')
        }

        const header = new Uint8Array([82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80]) // RIFF / WEBP
        new DataView(header.buffer).setUint32(4, 4 + end - payload, true)
        const bitmap = await createImageBitmap(new Blob([header, bytes.slice(payload, end)], { type: 'image/webp' }))
        frames.push({
          bitmap,
          x: uint24(start) * 2,
          y: uint24(start + 3) * 2,
          duration: uint24(start + 12),
          dispose: Boolean(flags & 1),
        })
        signal.throwIfAborted()
      }
      offset = end + size % 2
    }
    if (!frames.length) throw new Error('No archive character frames')
    return frames
  } catch (error) {
    frames.forEach(({ bitmap }) => bitmap.close())
    throw error
  }
}
