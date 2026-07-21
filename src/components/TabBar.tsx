import { useLanguage } from '../contexts/LanguageContext'
import type { QRContentType } from '../types'

const ICONS: Record<QRContentType, string> = {
  url:      'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1',
  wifi:     'M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0',
  email:    'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  vcard:    'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  sms:      'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z',
  calendar: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
}

interface Props {
  active: QRContentType
  onChange: (t: QRContentType) => void
}

const TYPES: QRContentType[] = ['url', 'wifi', 'email', 'vcard', 'sms', 'calendar']

export function TabBar({ active, onChange }: Props) {
  const { t } = useLanguage()

  return (
    <div className="tab-bar" role="tablist" aria-label="QR content type">
      {TYPES.map((type) => (
        <button
          key={type}
          role="tab"
          aria-selected={active === type}
          onClick={() => onChange(type)}
          className={`tab-btn ${active === type ? 'tab-btn--active' : ''}`}
        >
          <svg
            className="w-4 h-4 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d={ICONS[type]} />
          </svg>
          <span className="hidden sm:inline">{t.tabs[type]}</span>
        </button>
      ))}
    </div>
  )
}
