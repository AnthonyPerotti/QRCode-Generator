import { useLanguage } from '../../contexts/LanguageContext'
import type { VCardData } from '../../types'

interface Props {
  data: VCardData
  onChange: (d: VCardData) => void
}

export function VCardInput({ data, onChange }: Props) {
  const { t } = useLanguage()

  function set<K extends keyof VCardData>(key: K, value: VCardData[K]) {
    onChange({ ...data, [key]: value })
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-[var(--accent)] font-medium">{t.notAllRequired}</p>

      <div>
        <p className="field-label">{t.yourName}</p>
        <div className="field-row">
          <input
            type="text"
            value={data.firstName}
            onChange={(e) => set('firstName', e.target.value)}
            placeholder={t.firstName}
            className="field-input flex-1"
          />
          <input
            type="text"
            value={data.lastName}
            onChange={(e) => set('lastName', e.target.value)}
            placeholder={t.lastName}
            className="field-input flex-1"
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field-group flex-1">
          <label className="field-label">{t.organization}</label>
          <input
            type="text"
            value={data.org}
            onChange={(e) => set('org', e.target.value)}
            placeholder={t.organizationPlaceholder}
            className="field-input"
          />
        </div>
        <div className="field-group flex-1">
          <label className="field-label">{t.role}</label>
          <input
            type="text"
            value={data.role}
            onChange={(e) => set('role', e.target.value)}
            placeholder={t.rolePlaceholder}
            className="field-input"
          />
        </div>
      </div>

      <div>
        <p className="field-label">{t.numbers}</p>
        <div className="space-y-2">
          <input
            type="tel"
            value={data.cell}
            onChange={(e) => set('cell', e.target.value)}
            placeholder={t.cellphone}
            className="field-input"
          />
          <div className="field-row">
            <input
              type="tel"
              value={data.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder={t.phone}
              className="field-input flex-1"
            />
            <input
              type="tel"
              value={data.fax}
              onChange={(e) => set('fax', e.target.value)}
              placeholder={t.fax}
              className="field-input flex-1"
            />
          </div>
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">{t.emailAddress}</label>
        <input
          type="email"
          value={data.email}
          onChange={(e) => set('email', e.target.value)}
          placeholder="you@example.com"
          className="field-input"
        />
      </div>

      <div className="field-group">
        <label className="field-label">{t.street}</label>
        <input
          type="text"
          value={data.street}
          onChange={(e) => set('street', e.target.value)}
          placeholder={t.streetPlaceholder}
          className="field-input"
        />
      </div>

      <div className="field-row">
        <input
          type="text"
          value={data.zip}
          onChange={(e) => set('zip', e.target.value)}
          placeholder={t.zipCode}
          className="field-input w-28"
        />
        <input
          type="text"
          value={data.city}
          onChange={(e) => set('city', e.target.value)}
          placeholder={t.cityPlaceholder}
          className="field-input flex-1"
        />
      </div>

      <div className="field-row">
        <input
          type="text"
          value={data.state}
          onChange={(e) => set('state', e.target.value)}
          placeholder={t.statePlaceholder}
          className="field-input flex-1"
        />
        <input
          type="text"
          value={data.country}
          onChange={(e) => set('country', e.target.value)}
          placeholder={t.countryPlaceholder}
          className="field-input flex-1"
        />
      </div>

      <div className="field-group">
        <label className="field-label">{t.website}</label>
        <input
          type="url"
          value={data.website}
          onChange={(e) => set('website', e.target.value)}
          placeholder={t.websitePlaceholder}
          className="field-input"
        />
      </div>
    </div>
  )
}
