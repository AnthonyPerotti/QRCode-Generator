import { useEffect, useRef, useState, useCallback } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { useQRRenderer } from '../hooks/useQRRenderer'
import type { QRSettings, ViewMode } from '../types'

const PREVIEW_SIZE = 300

interface Props {
  qrText: string
  settings: QRSettings
  viewMode: ViewMode
  onViewModeChange: (m: ViewMode) => void
}

export function QRPreview({ qrText, settings, viewMode, onViewModeChange }: Props) {
  const { t } = useLanguage()
  const { render } = useQRRenderer()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ x: 5, y: -8 })

  const redraw = useCallback(() => {
    if (canvasRef.current) {
      render(canvasRef.current, qrText, settings, PREVIEW_SIZE)
    }
  }, [qrText, settings, render])

  useEffect(() => {
    redraw()
  }, [redraw])

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (viewMode !== '3d') return
    const rect = e.currentTarget.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) / (rect.width / 2)
    const dy = (e.clientY - cy) / (rect.height / 2)
    setTilt({ x: -dy * 14, y: dx * 14 })
  }

  function handleMouseLeave() {
    setTilt({ x: 5, y: -8 })
  }

  const is3d = viewMode === '3d'

  return (
    <div className="preview-section">
      {/* View mode toggle */}
      <div className="view-toggle" role="group" aria-label="Preview mode">
        <button
          onClick={() => onViewModeChange('2d')}
          className={`view-toggle-btn ${!is3d ? 'view-toggle-btn--active' : ''}`}
          aria-pressed={!is3d}
        >
          {t.view2d}
        </button>
        <button
          onClick={() => onViewModeChange('3d')}
          className={`view-toggle-btn ${is3d ? 'view-toggle-btn--active' : ''}`}
          aria-pressed={is3d}
        >
          {t.view3d}
        </button>
      </div>

      {/* Preview area */}
      <div
        ref={containerRef}
        className={`preview-stage ${is3d ? 'preview-stage--3d' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={t.preview}
      >
        <div
          className={`preview-card ${is3d ? 'preview-card--3d' : ''} ${settings.transparentBg ? 'checkerboard' : ''}`}
          style={{
            ...(is3d
              ? {
                  transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                  transition: 'transform 0.12s ease-out',
                }
              : {}),
          }}
        >
          {is3d && <div className="card-shine" aria-hidden="true" />}
          {qrText.trim() ? (
            <canvas
              ref={canvasRef}
              width={PREVIEW_SIZE}
              height={PREVIEW_SIZE}
              className="qr-canvas"
              aria-label="QR Code preview"
            />
          ) : (
            <div className="empty-preview" aria-hidden="true">
              <canvas
                ref={canvasRef}
                width={PREVIEW_SIZE}
                height={PREVIEW_SIZE}
                className="hidden"
              />
              <svg className="w-16 h-16 opacity-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <p className="text-xs text-center opacity-30 mt-2 max-w-[180px]">{t.noContent}</p>
            </div>
          )}
        </div>

        {is3d && (
          <div
            className="card-shadow-3d"
            style={{
              transform: `perspective(700px) rotateX(${tilt.x * 0.5}deg) rotateY(${tilt.y * 0.5}deg) translateZ(-40px)`,
              transition: 'transform 0.12s ease-out',
            }}
          />
        )}
      </div>
    </div>
  )
}
