import { getMatrix } from '../hooks/useQRRenderer'
import type { StlSettings, QRSettings } from '../types'
import { PREDEFINED_ICONS } from './icons'

class ModelBuilder {
  parts: Record<string, number[]> = {
    base: [],
    border: [],
    qr: [],
    text: []
  }
  
  currentPart: string = 'base'
  
  setPart(name: string) {
    if (!this.parts[name]) this.parts[name] = []
    this.currentPart = name
  }

  addTriangle(v1: [number, number, number], v2: [number, number, number], v3: [number, number, number]) {
    const u = [v2[0] - v1[0], v2[1] - v1[1], v2[2] - v1[2]]
    const v = [v3[0] - v1[0], v3[1] - v1[1], v3[2] - v1[2]]
    const nx = u[1] * v[2] - u[2] * v[1]
    const ny = u[2] * v[0] - u[0] * v[2]
    const nz = u[0] * v[1] - u[1] * v[0]
    
    const len = Math.hypot(nx, ny, nz)
    const normal = len > 0 ? [nx / len, ny / len, nz / len] : [0, 0, 0]
    
    this.parts[this.currentPart].push(...normal, ...v1, ...v2, ...v3)
  }

  addBox(x: number, y: number, z: number, w: number, h: number, d: number) {
    if (w <= 0.001 || h <= 0.001 || d <= 0) return
    // Front face (Y = y)
    this.addTriangle([x, y, z], [x + w, y, z], [x + w, y, z + d])
    this.addTriangle([x, y, z], [x + w, y, z + d], [x, y, z + d])
    // Back face (Y = y + h)
    this.addTriangle([x + w, y + h, z], [x, y + h, z], [x + w, y + h, z + d])
    this.addTriangle([x, y + h, z], [x, y + h, z + d], [x + w, y + h, z + d])
    // Left face (X = x)
    this.addTriangle([x, y + h, z], [x, y, z], [x, y + h, z + d])
    this.addTriangle([x, y, z], [x, y, z + d], [x, y + h, z + d])
    // Right face (X = x + w)
    this.addTriangle([x + w, y, z], [x + w, y + h, z], [x + w, y, z + d])
    this.addTriangle([x + w, y + h, z], [x + w, y + h, z + d], [x + w, y, z + d])
    // Top face (Z = z + d)
    this.addTriangle([x, y, z + d], [x + w, y, z + d], [x + w, y + h, z + d])
    this.addTriangle([x, y, z + d], [x + w, y + h, z + d], [x, y + h, z + d])
    // Bottom face (Z = z)
    this.addTriangle([x + w, y, z], [x, y, z], [x + w, y + h, z])
    this.addTriangle([x, y, z], [x, y + h, z], [x + w, y + h, z])
  }

  addPieSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number, zStart: number, zEnd: number, segments = 8) {
    if (r <= 0) return
    const dAngle = (endAngle - startAngle) / segments
    for (let i = 0; i < segments; i++) {
      const a1 = startAngle + i * dAngle
      const a2 = startAngle + (i + 1) * dAngle
      const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)]
      const p2 = [cx + r * Math.cos(a2), cy + r * Math.sin(a2)]
      
      // Top
      this.addTriangle([p1[0], p1[1], zEnd], [p2[0], p2[1], zEnd], [cx, cy, zEnd])
      // Bottom
      this.addTriangle([p2[0], p2[1], zStart], [p1[0], p1[1], zStart], [cx, cy, zStart])
      // Outer wall
      this.addTriangle([p1[0], p1[1], zStart], [p2[0], p2[1], zStart], [p2[0], p2[1], zEnd])
      this.addTriangle([p1[0], p1[1], zStart], [p2[0], p2[1], zEnd], [p1[0], p1[1], zEnd])
    }
    
    // Draw the two straight walls of the pie slice to make it a closed, manifold volume
    const startP = [cx + r * Math.cos(startAngle), cy + r * Math.sin(startAngle)]
    const endP = [cx + r * Math.cos(endAngle), cy + r * Math.sin(endAngle)]
    
    // Wall 1: Center to startP
    this.addTriangle([cx, cy, zStart], [startP[0], startP[1], zStart], [startP[0], startP[1], zEnd])
    this.addTriangle([cx, cy, zStart], [startP[0], startP[1], zEnd], [cx, cy, zEnd])
    
    // Wall 2: endP to Center
    this.addTriangle([cx, cy, zStart], [endP[0], endP[1], zEnd], [endP[0], endP[1], zStart])
    this.addTriangle([cx, cy, zStart], [cx, cy, zEnd], [endP[0], endP[1], zEnd])
  }

  extrudePolygon(pts: [number, number][], zStart: number, zEnd: number) {
    let cx = 0, cy = 0
    for (const p of pts) { cx += p[0]; cy += p[1] }
    cx /= pts.length; cy /= pts.length

    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i]
      const p2 = pts[(i + 1) % pts.length]
      this.addTriangle([p1[0], p1[1], zEnd], [p2[0], p2[1], zEnd], [cx, cy, zEnd])
      this.addTriangle([p2[0], p2[1], zStart], [p1[0], p1[1], zStart], [cx, cy, zStart])
      this.addTriangle([p1[0], p1[1], zStart], [p2[0], p2[1], zStart], [p2[0], p2[1], zEnd])
      this.addTriangle([p1[0], p1[1], zStart], [p2[0], p2[1], zEnd], [p1[0], p1[1], zEnd])
    }
  }

  addRing(cx: number, cy: number, rOut: number, rIn: number, zStart: number, zEnd: number, segments = 24) {
    for (let i = 0; i < segments; i++) {
      const a1 = (Math.PI * 2 * i) / segments
      const a2 = (Math.PI * 2 * (i + 1)) / segments
      const out1 = [cx + rOut * Math.cos(a1), cy + rOut * Math.sin(a1)]
      const out2 = [cx + rOut * Math.cos(a2), cy + rOut * Math.sin(a2)]
      const in1 = [cx + rIn * Math.cos(a1), cy + rIn * Math.sin(a1)]
      const in2 = [cx + rIn * Math.cos(a2), cy + rIn * Math.sin(a2)]
      
      this.addTriangle([...out1, zEnd] as any, [...out2, zEnd] as any, [...in1, zEnd] as any)
      this.addTriangle([...in1, zEnd] as any, [...out2, zEnd] as any, [...in2, zEnd] as any)
      this.addTriangle([...out2, zStart] as any, [...out1, zStart] as any, [...in2, zStart] as any)
      this.addTriangle([...in2, zStart] as any, [...out1, zStart] as any, [...in1, zStart] as any)
      this.addTriangle([...out1, zStart] as any, [...out2, zStart] as any, [...out2, zEnd] as any)
      this.addTriangle([...out1, zStart] as any, [...out2, zEnd] as any, [...out1, zEnd] as any)
      this.addTriangle([...in2, zStart] as any, [...in1, zStart] as any, [...in1, zEnd] as any)
      this.addTriangle([...in2, zStart] as any, [...in1, zEnd] as any, [...in2, zEnd] as any)
    }
  }

  addPolygonRing(outer: [number, number][], inner: [number, number][], zStart: number, zEnd: number) {
    for (let i = 0; i < outer.length; i++) {
      const iNext = (i + 1) % outer.length
      const o1 = outer[i]
      const o2 = outer[iNext]
      const i1 = inner[i]
      const i2 = inner[iNext]
      this.addTriangle([...o1, zEnd] as any, [...o2, zEnd] as any, [...i1, zEnd] as any)
      this.addTriangle([...i1, zEnd] as any, [...o2, zEnd] as any, [...i2, zEnd] as any)
      this.addTriangle([...o2, zStart] as any, [...o1, zStart] as any, [...i2, zStart] as any)
      this.addTriangle([...i2, zStart] as any, [...o1, zStart] as any, [...i1, zStart] as any)
      this.addTriangle([...o1, zStart] as any, [...o2, zStart] as any, [...o2, zEnd] as any)
      this.addTriangle([...o1, zStart] as any, [...o2, zEnd] as any, [...o1, zEnd] as any)
      this.addTriangle([...i2, zStart] as any, [...i1, zStart] as any, [...i1, zEnd] as any)
      this.addTriangle([...i2, zStart] as any, [...i1, zEnd] as any, [...i2, zEnd] as any)
    }
  }

  addKeychainTab(cx: number, cy: number, angle: number, ringRadius: number, holeRadius: number, zStart: number, zEnd: number, extendDist: number) {
    const segments = 32
    const outer: [number, number][] = []
    const inner: [number, number][] = []
    
    // Front semi-circle
    for (let i = 0; i <= segments / 2; i++) {
      const a = angle - Math.PI / 2 + (Math.PI * i) / (segments / 2)
      outer.push([cx + ringRadius * Math.cos(a), cy + ringRadius * Math.sin(a)])
      inner.push([cx + holeRadius * Math.cos(a), cy + holeRadius * Math.sin(a)])
    }
    
    // Back semi-circle
    for (let i = 0; i <= segments / 2; i++) {
      const a = angle + Math.PI / 2 + (Math.PI * i) / (segments / 2)
      const dx = -Math.cos(angle) * extendDist
      const dy = -Math.sin(angle) * extendDist
      outer.push([cx + dx + ringRadius * Math.cos(a), cy + dy + ringRadius * Math.sin(a)])
      inner.push([cx + holeRadius * Math.cos(a), cy + holeRadius * Math.sin(a)])
    }
    
    this.addPolygonRing(outer, inner, zStart, zEnd)
  }

  toBinarySTL(): Blob {
    let numTriangles = 0
    for (const p in this.parts) numTriangles += this.parts[p].length / 12
    const buffer = new ArrayBuffer(84 + numTriangles * 50)
    const view = new DataView(buffer)
    
    // 80 bytes header (leave as 0)
    view.setUint32(80, numTriangles, true)
    
    let offset = 84
    for (const p in this.parts) {
      const triangles = this.parts[p]
      for (let i = 0; i < triangles.length; i += 12) {
        // Normal
        view.setFloat32(offset, triangles[i], true)
        view.setFloat32(offset + 4, triangles[i+1], true)
        view.setFloat32(offset + 8, triangles[i+2], true)
        // V1
        view.setFloat32(offset + 12, triangles[i+3], true)
        view.setFloat32(offset + 16, triangles[i+4], true)
        view.setFloat32(offset + 20, triangles[i+5], true)
        // V2
        view.setFloat32(offset + 24, triangles[i+6], true)
        view.setFloat32(offset + 28, triangles[i+7], true)
        view.setFloat32(offset + 32, triangles[i+8], true)
        // V3
        view.setFloat32(offset + 36, triangles[i+9], true)
        view.setFloat32(offset + 40, triangles[i+10], true)
        view.setFloat32(offset + 44, triangles[i+11], true)
        
        // Attribute byte count
        view.setUint16(offset + 48, 0, true)
        
        offset += 50
      }
    }
    
    return new Blob([buffer], { type: 'application/octet-stream' })
  }
}

function getRoundedRect(w: number, h: number, r: number, segs = 8): [number, number][] {
  const pts: [number, number][] = []
  r = Math.min(r, w / 2, h / 2)
  if (r <= 0) return [[0, 0], [w, 0], [w, h], [0, h]]
  for (let i = 0; i <= segs; i++) pts.push([r + r * Math.cos(Math.PI + (Math.PI / 2) * (i / segs)), r + r * Math.sin(Math.PI + (Math.PI / 2) * (i / segs))])
  for (let i = 0; i <= segs; i++) pts.push([w - r + r * Math.cos(Math.PI * 1.5 + (Math.PI / 2) * (i / segs)), r + r * Math.sin(Math.PI * 1.5 + (Math.PI / 2) * (i / segs))])
  for (let i = 0; i <= segs; i++) pts.push([w - r + r * Math.cos((Math.PI / 2) * (i / segs)), h - r + r * Math.sin((Math.PI / 2) * (i / segs))])
  for (let i = 0; i <= segs; i++) pts.push([r + r * Math.cos(Math.PI * 0.5 + (Math.PI / 2) * (i / segs)), h - r + r * Math.sin(Math.PI * 0.5 + (Math.PI / 2) * (i / segs))])
  return pts
}

async function getLogoPixels(logoSrc: string, size: number): Promise<boolean[][]> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'Anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return resolve([])
      ctx.drawImage(img, 0, 0, size, size)
      const data = ctx.getImageData(0, 0, size, size).data
      const grid: boolean[][] = []
      for (let y = 0; y < size; y++) {
        const row: boolean[] = []
        for (let x = 0; x < size; x++) {
          const idx = (y * size + x) * 4
          const a = data[idx + 3]
          // If alpha is greater than a threshold, consider it solid
          row.push(a > 64)
        }
        grid.push(row)
      }
      resolve(grid)
    }
    img.onerror = () => resolve([])

    // Check if it's a predefined logo
    const predefinedEntry = Object.entries(PREDEFINED_ICONS).find(([name]) => name === logoSrc)
    if (predefinedEntry) {
      img.src = predefinedEntry[1]
    } else {
      img.src = logoSrc
    }
  })
}

async function getTextPixels(text: string, sizeInMm: number): Promise<{ pixels: boolean[][], wMm: number, hMm: number }> {
  if (!text) return { pixels: [], wMm: 0, hMm: 0 }
  return new Promise((resolve) => {
    const lines = text.split('\n')
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return resolve({ pixels: [], wMm: 0, hMm: 0 })

    const pxPerMm = 8
    const fontSizePx = sizeInMm * pxPerMm
    
    const parsedLines = lines.map(line => {
      let isBold = false
      let isItalic = false
      let t = line
      if (t.includes('**')) {
        isBold = true
        t = t.replace(/\*\*/g, '')
      }
      if (t.includes('*') && !t.includes('**')) {
        isItalic = true
        t = t.replace(/\*/g, '')
      }
      return { text: t, isBold, isItalic }
    })

    let maxW = 0
    let totalH = 0
    const lineHeights: number[] = []
    
    parsedLines.forEach(line => {
      ctx.font = `${line.isItalic ? 'italic ' : ''}${line.isBold ? 'bold ' : ''}${fontSizePx}px sans-serif`
      const metrics = ctx.measureText(line.text)
      const w = metrics.width
      const h = fontSizePx * 1.2
      maxW = Math.max(maxW, w)
      totalH += h
      lineHeights.push(h)
    })

    if (maxW === 0 || totalH === 0) return resolve({ pixels: [], wMm: 0, hMm: 0 })

    canvas.width = Math.ceil(maxW + fontSizePx * 2)
    canvas.height = Math.ceil(totalH + fontSizePx * 2)
    
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = 'white'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    
    let y = fontSizePx / 2
    parsedLines.forEach((line, i) => {
      ctx.font = `${line.isItalic ? 'italic ' : ''}${line.isBold ? 'bold ' : ''}${fontSizePx}px sans-serif`
      ctx.fillText(line.text, fontSizePx / 2, y)
      y += lineHeights[i]
    })

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let minX = canvas.width, maxX = 0, minY = canvas.height, maxY = 0
    for (let py = 0; py < canvas.height; py++) {
      for (let px = 0; px < canvas.width; px++) {
        const idx = (py * canvas.width + px) * 4
        if (imgData[idx] > 128) {
          if (px < minX) minX = px
          if (px > maxX) maxX = px
          if (py < minY) minY = py
          if (py > maxY) maxY = py
        }
      }
    }

    if (minX > maxX) return resolve({ pixels: [], wMm: 0, hMm: 0 })

    const pixels: boolean[][] = []
    for (let py = minY; py <= maxY; py++) {
      const row: boolean[] = []
      for (let px = minX; px <= maxX; px++) {
        row.push(imgData[(py * canvas.width + px) * 4] > 128)
      }
      pixels.push(row)
    }

    resolve({ 
      pixels, 
      wMm: (maxX - minX + 1) / pxPerMm, 
      hMm: (maxY - minY + 1) / pxPerMm 
    })
  })
}

export async function generateModel(text: string, qrSettings: QRSettings, stlSettings: StlSettings): Promise<any> {
  const matrix = getMatrix(text, qrSettings.errorLevel)
  if (!matrix) return null

  const builder = new ModelBuilder()
  let { 
    width: W, height: H, depth, corner: rRaw, border, borderWidth, borderDepth, qrDepth, 
    invert, qrCity, keychain, keychainPlacement, keychainHole, keychainThickness, keychainOffset, keychainMirror,
    nfc, nfcShape, nfcSize, nfcDepth, magnets, magnetShape, magnetSize, magnetDepth, magnetOffset,
    text: showText, textPlacement, textAlign, textContent, textSize, textMargin, textDepth
  } = stlSettings

  const r = Math.min(rRaw, W / 2, H / 2)
  const eps = 0.001

  // Pre-calculate text to adjust QR safe area
  let textData = { pixels: [] as boolean[][], wMm: 0, hMm: 0 }
  if (showText && textContent) {
    textData = await getTextPixels(textContent, textSize)
  }

  const safeMargin = border ? borderWidth + 2 : 4
  
  const qrAreaW = W - 2 * safeMargin
  const qrAreaH = H - 2 * safeMargin
  let qrAreaOffsetX = safeMargin
  let qrAreaOffsetY = safeMargin

  if (showText && textData.pixels.length > 0) {
    const textTotalHeight = textData.hMm + textMargin * 2
    const textTotalWidth = textData.wMm + textMargin * 2
    if (textPlacement === 'bottom') {
      H += textTotalHeight
      qrAreaOffsetY += textTotalHeight
    } else if (textPlacement === 'top') {
      H += textTotalHeight
    } else if (textPlacement === 'left') {
      W += textTotalWidth
      qrAreaOffsetX += textTotalWidth
    } else if (textPlacement === 'right') {
      W += textTotalWidth
    }
  }

  const N = matrix.modules.size
  const data = matrix.modules.data
  const qrSize = Math.max(10, Math.min(qrAreaW, qrAreaH))
  const blockSize = qrSize / N
  const offsetX = qrAreaOffsetX + (qrAreaW - qrSize) / 2
  const offsetY = qrAreaOffsetY + (qrAreaH - qrSize) / 2

  // 1. Build Base with Holes using BSP Grid approach
  const xSplits = [0, r, W - r, W]
  const ySplits = [0, r, H - r, H]
  
  if (nfc) {
    if (nfcShape === 'round') {
      for (let d = -nfcSize/2; d <= nfcSize/2; d += 1) {
        xSplits.push(W/2 + d)
        ySplits.push(H/2 + d)
      }
    } else {
      xSplits.push(W/2 - nfcSize/2, W/2 + nfcSize/2)
      ySplits.push(H/2 - nfcSize/2, H/2 + nfcSize/2)
    }
  }
  
  if (magnets) {
    const mOff = Math.max(magnetOffset, r)
    if (magnetShape === 'round') {
      for (let d = -magnetSize/2; d <= magnetSize/2; d += 1) {
        xSplits.push(mOff + magnetSize/2 + d, W - mOff - magnetSize/2 + d)
        ySplits.push(mOff + magnetSize/2 + d, H - mOff - magnetSize/2 + d)
      }
    } else {
      xSplits.push(mOff, mOff + magnetSize, W - mOff - magnetSize, W - mOff)
      ySplits.push(mOff, mOff + magnetSize, H - mOff - magnetSize, H - mOff)
    }
  }

  if (invert) {
    for (let i = 0; i <= N; i++) {
      xSplits.push(offsetX + i * blockSize)
      ySplits.push(offsetY + i * blockSize)
    }
  }

  const xs = Array.from(new Set(xSplits)).filter(x => x >= 0 && x <= W).sort((a, b) => a - b)
  const ys = Array.from(new Set(ySplits)).filter(y => y >= 0 && y <= H).sort((a, b) => a - b)

  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      const x1 = xs[i], x2 = xs[i+1]
      const y1 = ys[j], y2 = ys[j+1]
      if (x2 - x1 < eps || y2 - y1 < eps) continue
      
      const cx = (x1 + x2) / 2
      const cy = (y1 + y2) / 2

      // Check if inside a corner
      if (cx < r && cy < r) continue // Bottom-left
      if (cx > W - r && cy < r) continue // Bottom-right
      if (cx > W - r && cy > H - r) continue // Top-right
      if (cx < r && cy > H - r) continue // Top-left

      let zFloor = 0
      let zCeil = depth
      
      if (nfc) {
        if (nfcShape === 'round') {
          if (Math.hypot(cx - W/2, cy - H/2) <= nfcSize/2) zFloor = nfcDepth
        } else {
          if (cx >= W/2 - nfcSize/2 && cx <= W/2 + nfcSize/2 && cy >= H/2 - nfcSize/2 && cy <= H/2 + nfcSize/2) zFloor = nfcDepth
        }
      } 
      
      if (magnets) {
        const mOff = Math.max(magnetOffset, r)
        if (magnetShape === 'round') {
          const rMag = magnetSize / 2
          const inBL = Math.hypot(cx - (mOff + rMag), cy - (mOff + rMag)) <= rMag
          const inBR = Math.hypot(cx - (W - mOff - rMag), cy - (mOff + rMag)) <= rMag
          const inTR = Math.hypot(cx - (W - mOff - rMag), cy - (H - mOff - rMag)) <= rMag
          const inTL = Math.hypot(cx - (mOff + rMag), cy - (H - mOff - rMag)) <= rMag
          if (inBL || inBR || inTR || inTL) zFloor = Math.max(zFloor, magnetDepth)
        } else {
          const inBL = cx >= mOff && cx <= mOff + magnetSize && cy >= mOff && cy <= mOff + magnetSize
          const inBR = cx >= W - mOff - magnetSize && cx <= W - mOff && cy >= mOff && cy <= mOff + magnetSize
          const inTR = cx >= W - mOff - magnetSize && cx <= W - mOff && cy >= H - mOff - magnetSize && cy <= H - mOff
          const inTL = cx >= mOff && cx <= mOff + magnetSize && cy >= H - mOff - magnetSize && cy <= H - mOff
          if (inBL || inBR || inTR || inTL) zFloor = Math.max(zFloor, magnetDepth)
        }
      }

      // Deboss QR Code for invert
      if (invert && cx >= offsetX && cx <= offsetX + qrSize && cy >= offsetY && cy <= offsetY + qrSize) {
        const col = Math.floor((cx - offsetX) / blockSize)
        const row = N - 1 - Math.floor((cy - offsetY) / blockSize)
        if (row >= 0 && row < N && col >= 0 && col < N) {
          const isDark = data[row * N + col] === 1
          if (isDark) {
            zCeil = depth - qrDepth
          }
        }
      }

      if (zCeil > zFloor) {
        builder.addBox(x1, y1, zFloor, x2 - x1, y2 - y1, zCeil - zFloor)
      }
    }
  }

  // Draw the 4 corner pie slices
  if (r > 0) {
    builder.addPieSlice(r, r, r, Math.PI, Math.PI * 1.5, 0, depth)
    builder.addPieSlice(W - r, r, r, Math.PI * 1.5, Math.PI * 2, 0, depth)
    builder.addPieSlice(W - r, H - r, r, 0, Math.PI * 0.5, 0, depth)
    builder.addPieSlice(r, H - r, r, Math.PI * 0.5, Math.PI, 0, depth)
  }

  // 2. Border
  if (border && borderWidth > 0) {
    builder.setPart('border')
    const basePolygon = getRoundedRect(W, H, r)
    const innerPolygon = getRoundedRect(W - 2 * borderWidth, H - 2 * borderWidth, Math.max(0, r - borderWidth)).map(
      p => [p[0] + borderWidth, p[1] + borderWidth] as [number, number]
    )
    builder.addPolygonRing(basePolygon, innerPolygon, depth, depth + borderDepth)
  }

  // 3. Keychain
  if (keychain) {
    builder.setPart('base')
    const ringRadius = keychainHole / 2 + keychainThickness
    const holeRadius = keychainHole / 2
    
    const renderKeychain = (placement: string) => {
      let kx = 0, ky = 0, angle = 0
      const diagDist = r + ringRadius - keychainOffset
      
      if (placement === 'top') {
        kx = W / 2; ky = H + ringRadius - keychainOffset; angle = Math.PI / 2
      } else if (placement === 'bottom') {
        kx = W / 2; ky = -ringRadius + keychainOffset; angle = -Math.PI / 2
      } else if (placement === 'left') {
        kx = -ringRadius + keychainOffset; ky = H / 2; angle = Math.PI
      } else if (placement === 'right') {
        kx = W + ringRadius - keychainOffset; ky = H / 2; angle = 0
      } else if (placement === 'top-left') {
        kx = r + Math.cos(3*Math.PI/4) * diagDist
        ky = H - r + Math.sin(3*Math.PI/4) * diagDist
        angle = 3 * Math.PI / 4
      } else if (placement === 'top-right') {
        kx = W - r + Math.cos(Math.PI/4) * diagDist
        ky = H - r + Math.sin(Math.PI/4) * diagDist
        angle = Math.PI / 4
      } else if (placement === 'bottom-left') {
        kx = r + Math.cos(-3*Math.PI/4) * diagDist
        ky = r + Math.sin(-3*Math.PI/4) * diagDist
        angle = -3 * Math.PI / 4
      } else if (placement === 'bottom-right') {
        kx = W - r + Math.cos(-Math.PI/4) * diagDist
        ky = r + Math.sin(-Math.PI/4) * diagDist
        angle = -Math.PI / 4
      }
      
      builder.addKeychainTab(kx, ky, angle, ringRadius, holeRadius, 0, depth, ringRadius * 2)
    }

    renderKeychain(keychainPlacement)
    
    if (keychainMirror) {
      if (keychainPlacement === 'top') renderKeychain('bottom')
      else if (keychainPlacement === 'bottom') renderKeychain('top')
      else if (keychainPlacement === 'left') renderKeychain('right')
      else if (keychainPlacement === 'right') renderKeychain('left')
    }
  }

  // 4. Generate QR Code blocks
  builder.setPart('qr')
  
  // Logo masking
  let logoPixels: boolean[][] = []
  let logoModuleSize = 0
  let logoStartRow = 0
  let logoStartCol = 0

  if (qrSettings.logo) {
    logoModuleSize = Math.floor(N * (Math.min(qrSettings.logoSize, 25) / 100))
    // We want high resolution for voxelizing the logo, e.g., 64x64 grid inside the logo area
    const V_RES = 64
    logoPixels = await getLogoPixels(qrSettings.logo, V_RES)
    logoStartRow = Math.floor((N - logoModuleSize) / 2)
    logoStartCol = Math.floor((N - logoModuleSize) / 2)
    
    // 5. Draw Voxelized Logo
    if (logoPixels.length === V_RES) {
      const physicalLogoSize = logoModuleSize * blockSize
      const voxelSize = physicalLogoSize / V_RES
      const logoOffsetX = offsetX + logoStartCol * blockSize
      // Y is inverted in STL
      const logoOffsetY = offsetY + (N - logoStartRow - logoModuleSize) * blockSize
      
      for (let vy = 0; vy < V_RES; vy++) {
        for (let vx = 0; vx < V_RES; vx++) {
          if (logoPixels[vy][vx]) {
            const vxSTL = logoOffsetX + vx * voxelSize
            const vySTL = logoOffsetY + (V_RES - 1 - vy) * voxelSize
            const blockH = qrCity ? qrDepth + Math.random() : qrDepth
            builder.addBox(vxSTL, vySTL, depth, voxelSize, voxelSize, blockH)
          }
        }
      }
    }
  }

  if (!invert) {
    for (let row = 0; row < N; row++) {
      for (let col = 0; col < N; col++) {
        if (qrSettings.logo) {
          if (
            row >= logoStartRow - 1 && row <= logoStartRow + logoModuleSize &&
            col >= logoStartCol - 1 && col <= logoStartCol + logoModuleSize
          ) {
            continue 
          }
        }

        const isDark = data[row * N + col] === 1
        if (isDark) {
          const bx = offsetX + col * blockSize
          const by = offsetY + (N - 1 - row) * blockSize
          const blockH = qrCity ? qrDepth + Math.random() * 2 : qrDepth
          builder.addBox(bx, by, depth, blockSize, blockSize, blockH)
        }
      }
    }
  }

  // 5. Generate Text
  if (showText && textContent && textData.pixels.length > 0) {
    builder.setPart('text')
    const vSize = textData.hMm / textData.pixels.length // Voxel size
    const tW = textData.wMm
    const tH = textData.hMm

      let tx = 0, ty = 0
      
      // Calculate placement
      if (textPlacement === 'bottom') {
        tx = textAlign === 'center' ? (W / 2 - tW / 2) : (textAlign === 'end' ? (W - textMargin - tW) : textMargin)
        ty = textMargin
      } else if (textPlacement === 'top') {
        tx = textAlign === 'center' ? (W / 2 - tW / 2) : (textAlign === 'end' ? (W - textMargin - tW) : textMargin)
        ty = H - textMargin - tH
      } else if (textPlacement === 'left') {
        tx = textMargin
        // In STL Y axis, top is H and bottom is 0
        ty = textAlign === 'center' ? (H / 2 - tH / 2) : (textAlign === 'end' ? textMargin : (H - textMargin - tH))
      } else if (textPlacement === 'right') {
        tx = W - textMargin - tW
        ty = textAlign === 'center' ? (H / 2 - tH / 2) : (textAlign === 'end' ? textMargin : (H - textMargin - tH))
      }

      for (let py = 0; py < textData.pixels.length; py++) {
        for (let px = 0; px < textData.pixels[py].length; px++) {
          if (textData.pixels[py][px]) {
            const vx = tx + px * vSize
            // Invert Y axis for STL
            const vy = ty + (textData.pixels.length - 1 - py) * vSize
            builder.addBox(vx, vy, depth, vSize, vSize, textDepth)
          }
      }
    }
  }

  return builder
}
