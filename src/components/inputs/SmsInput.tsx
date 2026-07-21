import { useLanguage } from '../../contexts/LanguageContext'
import type { SmsData } from '../../types'

interface Props {
  data: SmsData
  onChange: (d: SmsData) => void
}

export function SmsInput({ data, onChange }: Props) {
  const { t } = useLanguage()

  function set<K extends keyof SmsData>(key: K, value: SmsData[K]) {
    onChange({ ...data, [key]: value })
  }

  return (
    <div className="space-y-4">
      <div className="field-group">
        <label className="field-label">{t.phoneNumber}</label>
        <input
          type="tel"
          value={data.phone}
          onChange={(e) => set('phone', e.target.value)}
          placeholder={t.phonePlaceholder}
          className="field-input"
        />
      </div>

      <div className="field-group">
        <label className="field-label">{t.message}</label>
        <textarea
          value={data.message}
          onChange={(e) => set('message', e.target.value)}
          placeholder={t.messagePlaceholder}
          className="field-textarea"
          rows={4}
        />
      </div>
    </div>
  )
}
