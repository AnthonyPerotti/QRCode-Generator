import { useState, useMemo } from 'react'
import QRCode from 'qrcode'
import { LanguageProvider } from './contexts/LanguageContext'
import { useLanguage } from './contexts/LanguageContext'
import { useQRRenderer } from './hooks/useQRRenderer'

import { Header } from './components/Header'
import { TabBar } from './components/TabBar'
import { QRPreview } from './components/QRPreview'
import { StylePanel } from './components/StylePanel'
import { STLPanel } from './components/STLPanel'
import { UrlInput } from './components/inputs/UrlInput'
import { WifiInput } from './components/inputs/WifiInput'
import { EmailInput } from './components/inputs/EmailInput'
import { VCardInput } from './components/inputs/VCardInput'
import { SmsInput } from './components/inputs/SmsInput'
import { CalendarInput } from './components/inputs/CalendarInput'

import { buildQRText } from './lib/qrHelpers'

import type {
  QRContentType,
  QRSettings,
  ViewMode,
  WifiData,
  EmailData,
  VCardData,
  SmsData,
  CalendarData,
} from './types'

const DEFAULT_SETTINGS: QRSettings = {
  fgColor: '#0f172a',
  bgColor: '#ffffff',
  transparentBg: false,
  logo: null,
  logoSize: 22,
  errorLevel: 'H',
  dotStyle: 'square',
  pngResolution: 1024,
}

const DEFAULT_WIFI: WifiData = { ssid: '', password: '', security: 'WPA', hidden: false }
const DEFAULT_EMAIL: EmailData = { recipient: '', subject: '', body: '' }
const DEFAULT_SMS: SmsData = { phone: '', message: '' }
const DEFAULT_VCARD: VCardData = {
  firstName: '', lastName: '', org: '', role: '',
  cell: '', phone: '', fax: '', email: '',
  street: '', city: '', zip: '', state: '', country: '', website: '',
}
const DEFAULT_CALENDAR: CalendarData = {
  eventName: '',
  startDate: new Date().toISOString().slice(0, 10),
  startTime: '09:00',
  endDate: new Date().toISOString().slice(0, 10),
  endTime: '10:00',
  allDay: false,
  location: '',
  description: '',
}

const RESOLUTIONS = [512, 1024, 2048, 4096] as const

function AppInner() {
  const { t } = useLanguage()
  const { render } = useQRRenderer()

  const [contentType, setContentType] = useState<QRContentType>('url')
  const [url, setUrl] = useState('https://example.com')
  const [wifi, setWifi] = useState<WifiData>(DEFAULT_WIFI)
  const [email, setEmail] = useState<EmailData>(DEFAULT_EMAIL)
  const [vcard, setVcard] = useState<VCardData>(DEFAULT_VCARD)
  const [sms, setSms] = useState<SmsData>(DEFAULT_SMS)
  const [calendar, setCalendar] = useState<CalendarData>(DEFAULT_CALENDAR)
  const [settings, setSettings] = useState<QRSettings>(DEFAULT_SETTINGS)
  const [viewMode, setViewMode] = useState<ViewMode>('2d')
  const [copied, setCopied] = useState(false)

  const qrText = useMemo(
    () => buildQRText(contentType, url, wifi, email, vcard, sms, calendar),
    [contentType, url, wifi, email, vcard, sms, calendar],
  )

  const disabled = !qrText.trim()

  function updateResolution(res: number) {
    setSettings((s) => ({ ...s, pngResolution: res }))
  }

  async function downloadPNG() {
    if (disabled) return
    const canvas = document.createElement('canvas')
    await render(canvas, qrText, settings, settings.pngResolution)
    const link = document.createElement('a')
    link.download = 'qrcode.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  async function downloadSVG() {
    if (disabled) return
    try {
      const svgStr = await QRCode.toString(qrText, {
        type: 'svg',
        width: settings.pngResolution,
        margin: 2,
        color: {
          dark: settings.fgColor,
          light: settings.transparentBg ? '#00000000' : settings.bgColor,
        },
        errorCorrectionLevel: settings.errorLevel,
      })
      const blob = new Blob([svgStr], { type: 'image/svg+xml' })
      const url2 = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.download = 'qrcode.svg'
      link.href = url2
      link.click()
      URL.revokeObjectURL(url2)
    } catch {
      // invalid QR data
    }
  }

  async function copyToClipboard() {
    if (disabled) return
    const canvas = document.createElement('canvas')
    await render(canvas, qrText, settings, 1024)
    canvas.toBlob(async (blob) => {
      if (!blob) return
      try {
        if (!window.isSecureContext) {
          alert('Aviso: O navegador bloqueia cópias de imagem em HTTP (sem HTTPS).\nClique com o botão direito na imagem do QR Code e escolha "Copiar imagem"!')
          return
        }
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (e) {
        alert('Ocorreu um erro ao copiar a imagem: ' + String(e))
      }
    })
  }

  return (
    <div className="app-root">
      <Header />

      <main className="app-main">
        <div className="app-layout">
          {/* Left column — inputs + style */}
          <div className="left-col">
            <div className="card">
              <TabBar active={contentType} onChange={setContentType} />
              <div className="card-body">
                {contentType === 'url'      && <UrlInput value={url} onChange={setUrl} />}
                {contentType === 'wifi'     && <WifiInput data={wifi} onChange={setWifi} />}
                {contentType === 'email'    && <EmailInput data={email} onChange={setEmail} />}
                {contentType === 'vcard'    && <VCardInput data={vcard} onChange={setVcard} />}
                {contentType === 'sms'      && <SmsInput data={sms} onChange={setSms} />}
                {contentType === 'calendar' && <CalendarInput data={calendar} onChange={setCalendar} />}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="section-title">{t.style}</h2>
              </div>
              <div className="card-body">
                <StylePanel settings={settings} onChange={setSettings} />
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <STLPanel qrText={qrText} qrSettings={settings} disabled={disabled} />
              </div>
            </div>
          </div>

          {/* Right column — preview + export */}
          <div className="right-col">
            <div className="card sticky-col">
              <QRPreview
                qrText={qrText}
                settings={settings}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />

              <div className="card-divider" />

              <div className="card-body">
                <h2 className="section-title mb-4">{t.export}</h2>

                {/* Resolution picker */}
                <div className="field-group mb-4">
                  <label className="field-label">{t.resolution}</label>
                  <div className="grid grid-cols-4 gap-2">
                    {RESOLUTIONS.map((res) => (
                      <button
                        key={res}
                        onClick={() => updateResolution(res)}
                        className={`option-btn ${settings.pngResolution === res ? 'option-btn--active' : ''}`}
                      >
                        {res >= 1024 ? `${res / 1024}k` : res}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1.5">{t.resolutionHint}</p>
                </div>

                {/* Download buttons */}
                <div className="space-y-2">
                  <button
                    onClick={downloadPNG}
                    disabled={disabled}
                    className="export-btn export-btn--primary"
                    id="btn-download-png"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {t.downloadPNG}
                    <span className="text-xs opacity-50 ml-auto">{settings.pngResolution}px</span>
                  </button>

                  <button
                    onClick={downloadSVG}
                    disabled={disabled}
                    className="export-btn export-btn--secondary"
                    id="btn-download-svg"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {t.downloadSVG}
                    <span className="text-xs opacity-50 ml-auto">SVG</span>
                  </button>

                  <button
                    onClick={copyToClipboard}
                    disabled={disabled}
                    className="export-btn export-btn--ghost"
                    id="btn-copy-clipboard"
                  >
                    {copied ? (
                      <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    )}
                    {copied ? t.copied : t.copyClipboard}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>{t.footer}</p>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AppInner />
    </LanguageProvider>
  )
}
