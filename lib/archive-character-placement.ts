import { characterWidth } from './archive-character-webp'

type Box = { left: number; top: number; right: number; bottom: number }

type Placement = {
  side: 'top' | 'left'
  box: Box
  width: number
  tucked: string
  peek: string
}

const clearance = 8
const sideAngle = -26

// Union of the visible pixels across all 38 WebP frames in source coordinates.
const topPixels = { left: 10, top: 4, right: 181 }
// The tilt keeps the brim inside the visible three quarters of the silhouette.
// These bounds include a pixel of padding around the rotated WebP's alpha.
const sidePixels = { left: 37, top: -48, bottom: 237, brim: 212 }

export function archiveCharacterLayout(folder: HTMLElement, obstacles: Element[]) {
  const bounds = folder.getBoundingClientRect()
  const style = getComputedStyle(folder)
  const matrix = style.transform === 'none' ? new DOMMatrix() : new DOMMatrix(style.transform)
  const [originX, originY] = style.transformOrigin.split(' ').map(parseFloat)
  const project = ({ left, top, right, bottom }: Box): Box => {
    const points = [[left, top], [right, top], [left, bottom], [right, bottom]].map(([x, y]) =>
      matrix.transformPoint({ x: x - originX, y: y - originY }))
    return {
      left: Math.min(...points.map(({ x }) => x)),
      top: Math.min(...points.map(({ y }) => y)),
      right: Math.max(...points.map(({ x }) => x)),
      bottom: Math.max(...points.map(({ y }) => y)),
    }
  }
  const width = folder.offsetWidth
  const folderBox = project({ left: 0, top: 0, right: width, bottom: folder.offsetHeight })
  const offsetX = bounds.left - folderBox.left
  const offsetY = bounds.top - folderBox.top
  const viewportWidth = document.documentElement.clientWidth
  const viewportHeight = document.documentElement.clientHeight
  const blockers = obstacles.flatMap((element) => {
    if (getComputedStyle(element).visibility !== 'visible' || !element.getClientRects().length) return []
    const { left, right, top, bottom } = element.getBoundingClientRect()
    const shadow = element.matches('.classified-folder, .classified-file-list') ? 7 : 0
    return [{ left, top, right: right + shadow, bottom: bottom + shadow }]
  })

  // Each pose slides along one axis without changing its angle. The mask is
  // the union of the exposed pixels' bounds for the entire outward/return path.
  const fits = (box: Box) => {
    const rect = project(box)
    const left = rect.left + offsetX - clearance
    const top = rect.top + offsetY - clearance
    const right = rect.right + offsetX + clearance
    const bottom = rect.bottom + offsetY + clearance
    return left >= 0 && top >= 0 && right <= viewportWidth && bottom <= viewportHeight
      && blockers.every((blocker) => right <= blocker.left || left >= blocker.right
        || bottom <= blocker.top || top >= blocker.bottom)
  }

  return { width, fits }
}

export function chooseArchiveCharacterPlacement({ width, fits }: ReturnType<typeof archiveCharacterLayout>): Placement | undefined {
  let top: Placement | undefined
  let left: Placement | undefined

  // The tab covers x=18..144. Keep the top opening to its right.
  for (const scale of [0.4, 0.34, 0.28]) {
    const exposedWidth = (topPixels.right - topPixels.left) * scale
    const exposedHeight = (180 - topPixels.top) * scale
    const edge = 18
    const ideal = Math.max(152, width * 0.62 - exposedWidth / 2)
    const positions = Array.from({ length: Math.max(0, Math.floor((width - exposedWidth - 160) / 8) + 1) },
      (_, index) => 152 + index * 8).sort((a, b) => Math.abs(ideal - a) - Math.abs(ideal - b))
    const position = positions.find((x) => fits({ left: x, top: edge - exposedHeight, right: x + exposedWidth, bottom: edge }))
    if (position === undefined) continue
    const x = (characterWidth - topPixels.left) * scale
    top = {
      side: 'top',
      box: { left: position, top: edge - exposedHeight, right: position + exposedWidth, bottom: edge },
      width: characterWidth * scale,
      tucked: `translate(${x}px, ${exposedHeight - topPixels.top * scale}px) scaleX(-1)`,
      peek: `translate(${x}px, ${-topPixels.top * scale}px) scaleX(-1)`,
    }
    break
  }

  for (const scale of [0.42, 0.35, 0.28, 0.23, 0.18]) {
    const exposedWidth = (sidePixels.brim - sidePixels.left) * scale
    const y = -sidePixels.top * scale
    const height = (sidePixels.bottom - sidePixels.top) * scale
    const box = { left: -exposedWidth, top: 45, right: 0, bottom: 45 + height }
    if (!fits(box)) continue
    left = {
      side: 'left',
      box,
      width: characterWidth * scale,
      tucked: `translate(${exposedWidth - sidePixels.left * scale}px, ${y}px) rotate(${sideAngle}deg)`,
      peek: `translate(${-sidePixels.left * scale}px, ${y}px) rotate(${sideAngle}deg)`,
    }
    break
  }

  return top && left ? (Math.random() < 0.5 ? top : left) : top ?? left
}
