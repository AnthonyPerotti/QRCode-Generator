import { useState, useEffect } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import type { StlSettings, QRSettings } from '../types'
import { generateModel } from '../lib/stlGenerator'
import { generate3MF } from '../lib/threemfGenerator'
import { STLViewer } from './STLViewer'

interface Props {
  qrText: string
  qrSettings: QRSettings
  disabled: boolean
}

export const DEFAULT_STL_SETTINGS: StlSettings = {
  width: 100,
  height: 100,
  depth: 3,
  corner: 5,
  border: true,
  borderWidth: 2,
  borderDepth: 1,
  qrDepth: 1,

  invert: false,
  qrCity: false,

  keychain: false,
  keychainPlacement: 'top-left',
  keychainHole: 3,
  keychainThickness: 3,
  keychainOffset: 1.5,
  keychainMirror: false,

  nfc: false,
  nfcShape: 'round',
  nfcSize: 25,
  nfcDepth: 1,

  magnets: false,
  magnetShape: 'round',
  magnetSize: 10,
  magnetDepth: 2,
  magnetOffset: 5,

  text: false,
  textPlacement: 'left',
  textAlign: 'center',
  textContent: 'My QR Code',
  textSize: 10,
  textMargin: 4,
  textDepth: 1,

  baseColor: '#ffffff',
  qrColor: '#000000',
  borderColor: '#000000',
  textColor: '#000000'
}

export function STLPanel({ qrText, qrSettings, disabled }: Props) {
  const { t } = useLanguage()
  const [stlSettings, setStlSettings] = useState<StlSettings>(DEFAULT_STL_SETTINGS)
  const [generating, setGenerating] = useState(false)
  const [previewModel, setPreviewModel] = useState<any>(null)

  // Debounced auto-preview
  useEffect(() => {
    if (disabled) return
    const timer = setTimeout(async () => {
      try {
        const model = await generateModel(qrText, qrSettings, stlSettings)
        setPreviewModel(model)
      } catch (e) {
        console.error('Preview error', e)
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [qrText, qrSettings, stlSettings, disabled])

  const update = (key: keyof StlSettings, value: any) => {
    setStlSettings(prev => ({ ...prev, [key]: value }))
  }

  const handleDownload = async () => {
    if (disabled || generating) return
    setGenerating(true)

    // Simulate slight delay to allow UI to update to "generating..." if needed
    await new Promise(r => setTimeout(r, 50))

    try {
      const model = await generateModel(qrText, qrSettings, stlSettings)
      if (model) {
        const blob = model.toBinarySTL()
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.download = 'qrcode-3d.stl'
        link.href = url
        link.click()
        URL.revokeObjectURL(url)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload3MF = async () => {
    if (disabled || generating) return
    setGenerating(true)

    await new Promise(r => setTimeout(r, 50))

    try {
      const model = await generateModel(qrText, qrSettings, stlSettings)
      if (model) {
        const blob = await generate3MF(model, stlSettings)
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.download = 'qrcode-3d.3mf'
        link.href = url
        link.click()
        URL.revokeObjectURL(url)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="panel space-y-6">
      <h3 className="panel-title">{t.stlOptions}</h3>

      <STLViewer model={previewModel} settings={stlSettings} />

      {/* Base Settings */}
      <div className="field-group">
        <h4 className="font-medium text-slate-700 dark:text-slate-300 mb-4">Base</h4>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <label className="text-sm text-slate-600 dark:text-slate-400">Base Color (3MF)</label>
            <div className="flex gap-2">
              <input type="color" value={stlSettings.baseColor} onChange={e => update('baseColor', e.target.value)} className="h-10 w-14 rounded cursor-pointer" />
              <input type="text" value={stlSettings.baseColor} onChange={e => update('baseColor', e.target.value)} className="field-input uppercase flex-1" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-slate-600 dark:text-slate-400">QR Code Color (3MF)</label>
            <div className="flex gap-2">
              <input type="color" value={stlSettings.qrColor} onChange={e => update('qrColor', e.target.value)} className="h-10 w-14 rounded cursor-pointer" />
              <input type="text" value={stlSettings.qrColor} onChange={e => update('qrColor', e.target.value)} className="field-input uppercase flex-1" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)]">{t.width} (mm)</label>
            <input
              type="number"
              className="field-input"
              value={stlSettings.width}
              onChange={e => update('width', Number(e.target.value))}
              min="20"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)]">{t.height} (mm)</label>
            <input
              type="number"
              className="field-input"
              value={stlSettings.height}
              onChange={e => update('height', Number(e.target.value))}
              min="20"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)]">{t.depth} (mm)</label>
            <input
              type="number"
              className="field-input"
              value={stlSettings.depth}
              onChange={e => update('depth', Number(e.target.value))}
              min="0.5" step="0.5"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)]">{t.corner} (mm)</label>
            <input
              type="number"
              className="field-input"
              value={stlSettings.corner}
              onChange={e => update('corner', Number(e.target.value))}
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Border Settings */}
      <div className="field-group">

        <label className="flex items-center space-x-2 text-sm cursor-pointer mb-2 mt-4">
          <input
            type="checkbox"
            checked={stlSettings.border}
            onChange={e => update('border', e.target.checked)}
            className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
          />
          <span className="font-medium">{t.border}</span>
        </label>
        {stlSettings.border && (
          <div className="grid grid-cols-2 gap-4 mt-2 pl-6 border-l-2 border-[var(--border)]">
            <div className="space-y-1">
              <label className="text-xs text-[var(--text-muted)]">{t.borderWidth} (mm)</label>
              <input
                type="number"
                className="field-input"
                value={stlSettings.borderWidth}
                onChange={e => update('borderWidth', Number(e.target.value))}
                min="1"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-[var(--text-muted)]">{t.borderDepth} (mm)</label>
              <input
                type="number"
                className="field-input"
                value={stlSettings.borderDepth}
                onChange={e => update('borderDepth', Number(e.target.value))}
                min="0.5" step="0.5"
              />
            </div>
            <div className="space-y-2 col-span-2">
              <label className="text-sm text-slate-600 dark:text-slate-400">Border Color (3MF)</label>
              <div className="flex gap-2">
                <input type="color" value={stlSettings.borderColor} onChange={e => update('borderColor', e.target.value)} className="h-10 w-14 rounded cursor-pointer" />
                <input type="text" value={stlSettings.borderColor} onChange={e => update('borderColor', e.target.value)} className="field-input uppercase flex-1" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* QR Settings for 3D */}
      <div className="field-group">
        <label className="field-label mb-3">QR Code</label>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)]">{t.qrDepth} (mm)</label>
            <input
              type="number"
              className="field-input"
              value={stlSettings.qrDepth}
              onChange={e => update('qrDepth', Number(e.target.value))}
              min="0.5" step="0.5"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="flex items-center space-x-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={stlSettings.invert}
              onChange={e => update('invert', e.target.checked)}
              className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
            />
            <span className="font-medium">{t.invert}</span>
            <span className="text-[var(--text-muted)] text-xs ml-2">- {t.invertHint}</span>
          </label>
          <label className="flex items-center space-x-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={stlSettings.qrCity}
              onChange={e => update('qrCity', e.target.checked)}
              className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
            />
            <span className="font-medium">{t.qrCity}</span>
            <span className="text-[var(--text-muted)] text-xs ml-2">- {t.qrCityHint}</span>
          </label>
        </div>
      </div>

      {/* Keychain */}
      <div className="field-group">
        <label className="flex items-center space-x-2 text-sm cursor-pointer mb-2">
          <input
            type="checkbox"
            checked={stlSettings.keychain}
            onChange={e => update('keychain', e.target.checked)}
            className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
          />
          <span className="font-medium">{t.keychain}</span>
          <span className="text-[var(--text-muted)] text-xs ml-2">- {t.addKeychain}</span>
        </label>
        {stlSettings.keychain && (
          <div className="space-y-3 mt-2 pl-6 border-l-2 border-[var(--border)]">
            <div className="space-y-1">
              <label className="text-xs text-[var(--text-muted)]">{t.placement}</label>
              <select
                className="field-select"
                value={stlSettings.keychainPlacement}
                onChange={e => update('keychainPlacement', e.target.value)}
              >
                <option value="top">top</option>
                <option value="bottom">bottom</option>
                <option value="left">left</option>
                <option value="right">right</option>
                <option value="top-left">top-left corner</option>
                <option value="top-right">top-right corner</option>
                <option value="bottom-left">bottom-left corner</option>
                <option value="bottom-right">bottom-right corner</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">{t.holeDiameter} (mm)</label>
                <input
                  type="number"
                  className="field-input"
                  value={stlSettings.keychainHole}
                  onChange={e => update('keychainHole', Number(e.target.value))}
                  min="2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">{t.materialThickness} (mm)</label>
                <input
                  type="number"
                  className="field-input"
                  value={stlSettings.keychainThickness}
                  onChange={e => update('keychainThickness', Number(e.target.value))}
                  min="1"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">{t.protrusionOffset} (mm)</label>
                <input
                  type="number"
                  className="field-input"
                  value={stlSettings.keychainOffset}
                  onChange={e => update('keychainOffset', Number(e.target.value))}
                  min="0"
                />
              </div>
            </div>
            <label className="flex items-center space-x-2 text-sm cursor-pointer mt-2">
              <input
                type="checkbox"
                checked={stlSettings.keychainMirror}
                onChange={e => update('keychainMirror', e.target.checked)}
                className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
              />
              <span className="font-medium text-xs">{t.mirrorHoles}</span>
              <span className="text-[var(--text-muted)] text-[10px] ml-1">{t.mirrorHolesHint}</span>
            </label>
          </div>
        )}
      </div>

      {/* NFC / RFID */}
      <div className="field-group">
        <label className="flex items-center space-x-2 text-sm cursor-pointer mb-2">
          <input
            type="checkbox"
            checked={stlSettings.nfc}
            onChange={e => update('nfc', e.target.checked)}
            className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
          />
          <span className="font-medium">{t.nfcRFID}</span>
          <span className="text-[var(--text-muted)] text-xs ml-2">- {t.addNFC}</span>
        </label>
        {stlSettings.nfc && (
          <div className="space-y-3 mt-2 pl-6 border-l-2 border-[var(--border)]">
            <div className="space-y-1">
              <label className="text-xs text-[var(--text-muted)]">{t.shape}</label>
              <select
                className="field-select"
                value={stlSettings.nfcShape}
                onChange={e => update('nfcShape', e.target.value)}
              >
                <option value="rectangle">{t.shapes.rectangle}</option>
                <option value="round">{t.shapes.rounded}</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">{t.size} (mm)</label>
                <input
                  type="number"
                  className="field-input"
                  value={stlSettings.nfcSize}
                  onChange={e => update('nfcSize', Number(e.target.value))}
                  min="5"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">{t.depth} (mm)</label>
                <input
                  type="number"
                  className="field-input"
                  value={stlSettings.nfcDepth}
                  onChange={e => update('nfcDepth', Number(e.target.value))}
                  min="0.5" step="0.5"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Magnets */}
      <div className="field-group">
        <label className="flex items-center space-x-2 text-sm cursor-pointer mb-2">
          <input
            type="checkbox"
            checked={stlSettings.magnets}
            onChange={e => update('magnets', e.target.checked)}
            className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
          />
          <span className="font-medium">{t.magnetPockets}</span>
          <span className="text-[var(--text-muted)] text-xs ml-2">- {t.addMagnets}</span>
        </label>
        {stlSettings.magnets && (
          <div className="space-y-3 mt-2 pl-6 border-l-2 border-[var(--border)]">
            <div className="space-y-1">
              <label className="text-xs text-[var(--text-muted)]">{t.shape}</label>
              <select
                className="field-select"
                value={stlSettings.magnetShape}
                onChange={e => update('magnetShape', e.target.value)}
              >
                <option value="rectangle">{t.shapes.rectangle}</option>
                <option value="round">{t.shapes.rounded}</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">{t.size} (mm)</label>
                <input
                  type="number"
                  className="field-input"
                  value={stlSettings.magnetSize}
                  onChange={e => update('magnetSize', Number(e.target.value))}
                  min="2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">{t.depth} (mm)</label>
                <input
                  type="number"
                  className="field-input"
                  value={stlSettings.magnetDepth}
                  onChange={e => update('magnetDepth', Number(e.target.value))}
                  min="0.5" step="0.5"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-[var(--text-muted)]">{t.offsetEdge} (mm)</label>
              <input
                type="number"
                className="field-input"
                value={stlSettings.magnetOffset}
                onChange={e => update('magnetOffset', Number(e.target.value))}
                min="0"
              />
            </div>
          </div>
        )}
      </div>

      {/* Text */}
      <div className="field-group">
        <label className="flex items-center space-x-2 text-sm cursor-pointer mb-2">
          <input
            type="checkbox"
            checked={stlSettings.text}
            onChange={e => update('text', e.target.checked)}
            className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
          />
          <span className="font-medium">{t.text}</span>
          <span className="text-[var(--text-muted)] text-xs ml-2">- {t.addText}</span>
        </label>
        {stlSettings.text && (
          <div className="space-y-3 mt-2 pl-6 border-l-2 border-[var(--border)]">
            <div className="space-y-2 mb-2">
              <label className="text-sm text-slate-600 dark:text-slate-400">Text Color (3MF)</label>
              <div className="flex gap-2">
                <input type="color" value={stlSettings.textColor} onChange={e => update('textColor', e.target.value)} className="h-10 w-14 rounded cursor-pointer" />
                <input type="text" value={stlSettings.textColor} onChange={e => update('textColor', e.target.value)} className="field-input uppercase flex-1" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1 w-32">
                <label className="text-xs text-[var(--text-muted)]">{t.placement}</label>
                <select
                  className="field-select"
                  value={stlSettings.textPlacement}
                  onChange={e => update('textPlacement', e.target.value)}
                >
                  <option value="top">top</option>
                  <option value="bottom">bottom</option>
                  <option value="left">left</option>
                  <option value="right">right</option>
                </select>
              </div>
              <div className="flex items-center mt-5 space-x-1">
                {(stlSettings.textPlacement === 'left' || stlSettings.textPlacement === 'right') ? (
                  <>
                    <button
                      onClick={() => update('textAlign', 'start')}
                      className={`p-2 rounded border ${stlSettings.textAlign === 'start' ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20V4M5 11l7-7 7 7" /></svg>
                    </button>
                    <button
                      onClick={() => update('textAlign', 'center')}
                      className={`p-2 rounded border ${stlSettings.textAlign === 'center' ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 9h16M4 15h16" /></svg>
                    </button>
                    <button
                      onClick={() => update('textAlign', 'end')}
                      className={`p-2 rounded border ${stlSettings.textAlign === 'end' ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 4v16M5 13l7 7 7-7" /></svg>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => update('textAlign', 'start')}
                      className={`p-2 rounded border ${stlSettings.textAlign === 'start' ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h10M4 18h16" /></svg>
                    </button>
                    <button
                      onClick={() => update('textAlign', 'center')}
                      className={`p-2 rounded border ${stlSettings.textAlign === 'center' ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M7 12h10M4 18h16" /></svg>
                    </button>
                    <button
                      onClick={() => update('textAlign', 'end')}
                      className={`p-2 rounded border ${stlSettings.textAlign === 'end' ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M10 12h10M4 18h16" /></svg>
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-[var(--text-muted)]">{t.textContent}</label>
              <textarea
                className="field-textarea min-h-[60px]"
                value={stlSettings.textContent}
                onChange={e => update('textContent', e.target.value)}
              />
              <p className="text-[10px] text-[var(--text-muted)] whitespace-pre-line leading-tight mt-1">{t.textHint}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">{t.textSize} (mm)</label>
                <input
                  type="number"
                  className="field-input"
                  value={stlSettings.textSize}
                  onChange={e => update('textSize', Number(e.target.value))}
                  min="2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">{t.textMargin} (mm)</label>
                <input
                  type="number"
                  className="field-input"
                  value={stlSettings.textMargin}
                  onChange={e => update('textMargin', Number(e.target.value))}
                  min="0"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-[var(--text-muted)]">{t.textDepth} (mm)</label>
              <input
                type="number"
                className="field-input w-1/2"
                value={stlSettings.textDepth}
                onChange={e => update('textDepth', Number(e.target.value))}
                min="0.5" step="0.5"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={handleDownload}
          disabled={disabled || generating}
          className="btn-primary flex-1 flex justify-center items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          STL (.stl)
        </button>
        <button
          onClick={handleDownload3MF}
          disabled={disabled || generating}
          className="btn-primary flex-1 flex justify-center items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 border-none hover:from-purple-600 hover:to-indigo-700"
          title="Multi-Color format optimized for Bambu Studio"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          3MF (Colors)
        </button>
      </div>
    </div>
  )
}
