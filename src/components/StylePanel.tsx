import { useRef } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { PREDEFINED_ICONS } from '../lib/icons'
import type { QRSettings, DotStyle } from '../types'

interface Props {
  settings: QRSettings
  onChange: (s: QRSettings) => void
}

const DOT_STYLES: DotStyle[] = ['square', 'rounded', 'dots']
const ERROR_LEVELS = ['L', 'M', 'Q', 'H'] as const

export function StylePanel({ settings, onChange }: Props) {
  const { t } = useLanguage()
  const fileRef = useRef<HTMLInputElement>(null)

  function set<K extends keyof QRSettings>(key: K, value: QRSettings[K]) {
    onChange({ ...settings, [key]: value })
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => set('logo', ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  function removeLogo() {
    set('logo', null)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="space-y-5">
      {/* Colors */}
      <div className="grid grid-cols-2 gap-4">
        <div className="field-group">
          <label className="field-label">{t.fgColor}</label>
          <div className="color-row">
            <input
              type="color"
              value={settings.fgColor}
              onChange={(e) => set('fgColor', e.target.value)}
              className="color-swatch"
              aria-label={t.fgColor}
            />
            <input
              type="text"
              value={settings.fgColor}
              onChange={(e) => set('fgColor', e.target.value)}
              className="field-input font-mono text-xs"
              maxLength={9}
            />
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">{t.bgColor}</label>
          <div className="color-row">
            <input
              type="color"
              value={settings.bgColor}
              onChange={(e) => set('bgColor', e.target.value)}
              disabled={settings.transparentBg}
              className="color-swatch disabled:opacity-30"
              aria-label={t.bgColor}
            />
            <input
              type="text"
              value={settings.transparentBg ? 'transparent' : settings.bgColor}
              onChange={(e) => set('bgColor', e.target.value)}
              disabled={settings.transparentBg}
              className="field-input font-mono text-xs disabled:opacity-40"
              maxLength={9}
            />
          </div>
        </div>
      </div>

      {/* Transparent toggle */}
      <div className="toggle-row">
        <span className="text-sm text-[var(--text-secondary)]">{t.transparentBg}</span>
        <button
          type="button"
          role="switch"
          aria-checked={settings.transparentBg}
          onClick={() => set('transparentBg', !settings.transparentBg)}
          className={`toggle ${settings.transparentBg ? 'toggle--on' : ''}`}
        >
          <span className={`toggle-thumb ${settings.transparentBg ? 'toggle-thumb--on' : ''}`} />
        </button>
      </div>

      {/* Dot Style */}
      <div className="field-group">
        <label className="field-label">{t.dotStyle}</label>
        <div className="grid grid-cols-3 gap-2">
          {DOT_STYLES.map((s) => (
            <button
              key={s}
              onClick={() => set('dotStyle', s)}
              className={`option-btn ${settings.dotStyle === s ? 'option-btn--active' : ''}`}
            >
              {t.dotStyles[s]}
            </button>
          ))}
        </div>
      </div>

      {/* Error Correction */}
      <div className="field-group">
        <label className="field-label">{t.errorLevel}</label>
        <div className="grid grid-cols-4 gap-2">
          {ERROR_LEVELS.map((lvl) => (
            <button
              key={lvl}
              onClick={() => set('errorLevel', lvl)}
              className={`option-btn ${settings.errorLevel === lvl ? 'option-btn--active' : ''}`}
            >
              {lvl}
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--text-muted)] mt-1.5">{t.errorLevelHint}</p>
      </div>

      {/* Logo */}
      <div className="field-group">
        <label className="field-label">{t.logo}</label>

        {!settings.logo ? (
          <div className="space-y-3">
            <label className="logo-dropzone">
              <svg className="w-7 h-7 mb-1 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
              </svg>
              <span className="text-sm opacity-50">{t.uploadSvgOrImage || t.logoUploadHint}</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>

            <div>
              <p className="text-xs text-[var(--text-muted)] mb-2">{t.predefinedIcons}</p>
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(PREDEFINED_ICONS).map(([name, url]) => (
                  <button
                    key={name}
                    onClick={() => set('logo', url)}
                    className="flex items-center justify-center p-2 rounded-md border border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-light)] transition-colors"
                    title={name}
                  >
                    <img src={url} alt={name} className="w-5 h-5 invert dark:invert-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="logo-preview-row">
              <img src={settings.logo} alt="Logo" className="logo-thumb" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)]">{t.logoLoaded}</p>
                <p className="text-xs text-[var(--text-muted)]">{settings.logoSize}%</p>
              </div>
              <button onClick={removeLogo} className="icon-btn" title={t.removeLogo}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs text-[var(--text-muted)] mb-1.5">
                <span>{t.logoSize}</span>
                <span className="font-mono">{settings.logoSize}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="25"
                value={settings.logoSize}
                onChange={(e) => set('logoSize', Number(e.target.value))}
                className="slider"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
