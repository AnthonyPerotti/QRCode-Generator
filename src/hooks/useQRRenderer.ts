import { useCallback } from 'react'
import QRCode from 'qrcode'
import type { QRSettings } from '../types'

export type RawQR = { modules: { size: number; data: Uint8Array } }

export function getMatrix(text: string, errorLevel: string): RawQR | null {
  try {
    // qrcode exports `create` via its CommonJS module object
    return (QRCode as unknown as { create: (t: string, o: object) => RawQR }).create(text, {
      errorCorrectionLevel: errorLevel,
    })
  } catch {
    return null
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawModule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  dotStyle: string,
) {
  if (dotStyle === 'dots') {
    ctx.beginPath()
    ctx.arc(x + size / 2, y + size / 2, size * 0.44, 0, Math.PI * 2)
    ctx.fill()
  } else if (dotStyle === 'rounded') {
    roundRect(ctx, x + 0.5, y + 0.5, size - 1, size - 1, size * 0.28)
    ctx.fill()
  } else {
    ctx.fillRect(x, y, size, size)
  }
}

async function overlayLogo(
  ctx: CanvasRenderingContext2D,
  logo: string,
  canvasSize: number,
  logoSizePct: number,
  bgColor: string,
  transparent: boolean,
) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = reject
    img.src = logo
  })

  const px = (canvasSize * logoSizePct) / 100
  const x = (canvasSize - px) / 2
  const y = (canvasSize - px) / 2
  // Make the background padding very small so it doesn't destroy alignment patterns
  const pad = px * 0.05
  const r = px * 0.12

  ctx.save()
  roundRect(ctx, x - pad, y - pad, px + pad * 2, px + pad * 2, r)
  ctx.fillStyle = transparent ? 'rgba(255,255,255,0.95)' : bgColor
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  roundRect(ctx, x, y, px, px, r * 0.7)
  ctx.clip()
  ctx.drawImage(img, x, y, px, px)
  ctx.restore()
}

export function useQRRenderer() {
  const render = useCallback(
    async (
      canvas: HTMLCanvasElement,
      text: string,
      settings: QRSettings,
      size: number,
    ): Promise<void> => {
      canvas.width = size
      canvas.height = size

      if (!text.trim()) {
        const ctx = canvas.getContext('2d')
        ctx?.clearRect(0, 0, size, size)
        return
      }

      const matrix = getMatrix(text, settings.errorLevel)
      if (!matrix) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const { size: count, data } = matrix.modules
      const marginModules = 2
      const totalModules = count + marginModules * 2
      const cell = size / totalModules
      const margin = marginModules * cell

      ctx.clearRect(0, 0, size, size)

      if (!settings.transparentBg) {
        ctx.fillStyle = settings.bgColor
        ctx.beginPath()
        roundRect(ctx, 0, 0, size, size, size * 0.05)
        ctx.fill()
      }

      ctx.fillStyle = settings.fgColor

      for (let row = 0; row < count; row++) {
        for (let col = 0; col < count; col++) {
          if (!data[row * count + col]) continue
          drawModule(ctx, margin + col * cell, margin + row * cell, cell, settings.dotStyle)
        }
      }

      if (settings.logo) {
        await overlayLogo(
          ctx,
          settings.logo,
          size,
          settings.logoSize,
          settings.bgColor,
          settings.transparentBg,
        )
      }
    },
    [],
  )

  return { render }
}
