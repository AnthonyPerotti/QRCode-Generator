import { useLanguage } from '../../contexts/LanguageContext'

interface Props {
  value: string
  onChange: (v: string) => void
}

export function UrlInput({ value, onChange }: Props) {
  const { t } = useLanguage()
  return (
    <div className="field-group">
      <label className="field-label">{t.textOrUrl}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.textPlaceholder}
        className="field-textarea"
        rows={5}
      />
    </div>
  )
}
