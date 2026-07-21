import { useLanguage } from '../../contexts/LanguageContext'
import type { EmailData } from '../../types'

interface Props {
  data: EmailData
  onChange: (d: EmailData) => void
}

export function EmailInput({ data, onChange }: Props) {
  const { t } = useLanguage()

  function set<K extends keyof EmailData>(key: K, value: EmailData[K]) {
    onChange({ ...data, [key]: value })
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-[var(--accent)] font-medium">{t.notAllRequired}</p>

      <div className="field-group">
        <label className="field-label">{t.recipient}</label>
        <input
          type="email"
          value={data.recipient}
          onChange={(e) => set('recipient', e.target.value)}
          placeholder={t.recipientPlaceholder}
          className="field-input"
        />
      </div>

      <div className="field-group">
        <label className="field-label">{t.subject}</label>
        <input
          type="text"
          value={data.subject}
          onChange={(e) => set('subject', e.target.value)}
          placeholder={t.subjectPlaceholder}
          className="field-input"
        />
      </div>

      <div className="field-group">
        <label className="field-label">{t.body}</label>
        <textarea
          value={data.body}
          onChange={(e) => set('body', e.target.value)}
          placeholder={t.bodyPlaceholder}
          className="field-textarea"
          rows={4}
        />
      </div>
    </div>
  )
}
