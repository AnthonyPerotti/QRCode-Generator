import { useLanguage } from '../../contexts/LanguageContext'
import type { CalendarData } from '../../types'

interface Props {
  data: CalendarData
  onChange: (d: CalendarData) => void
}

export function CalendarInput({ data, onChange }: Props) {
  const { t } = useLanguage()

  function set<K extends keyof CalendarData>(key: K, value: CalendarData[K]) {
    onChange({ ...data, [key]: value })
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="space-y-4">
      <div className="field-group">
        <label className="field-label">{t.eventName}</label>
        <input
          type="text"
          value={data.eventName}
          onChange={(e) => set('eventName', e.target.value)}
          placeholder={t.eventNamePlaceholder}
          className="field-input"
        />
      </div>

      <div className="field-row">
        <div className="field-group flex-1">
          <label className="field-label">{t.startDate}</label>
          <input
            type="date"
            value={data.startDate}
            onChange={(e) => set('startDate', e.target.value)}
            defaultValue={today}
            className="field-input"
          />
        </div>
        {!data.allDay && (
          <div className="field-group flex-1">
            <label className="field-label">{t.startTime}</label>
            <input
              type="time"
              value={data.startTime}
              onChange={(e) => set('startTime', e.target.value)}
              className="field-input"
            />
          </div>
        )}
      </div>

      <div className="field-row">
        <div className="field-group flex-1">
          <label className="field-label">{t.endDate}</label>
          <input
            type="date"
            value={data.endDate}
            onChange={(e) => set('endDate', e.target.value)}
            defaultValue={today}
            className="field-input"
          />
        </div>
        {!data.allDay && (
          <div className="field-group flex-1">
            <label className="field-label">{t.endTime}</label>
            <input
              type="time"
              value={data.endTime}
              onChange={(e) => set('endTime', e.target.value)}
              className="field-input"
            />
          </div>
        )}
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={data.allDay}
          onChange={(e) => set('allDay', e.target.checked)}
          className="field-checkbox"
        />
        <span className="text-sm text-[var(--text-secondary)]">{t.allDay}</span>
      </label>

      <div className="field-group">
        <label className="field-label">{t.location}</label>
        <input
          type="text"
          value={data.location}
          onChange={(e) => set('location', e.target.value)}
          placeholder={t.locationPlaceholder}
          className="field-input"
        />
      </div>

      <div className="field-group">
        <label className="field-label">{t.description}</label>
        <textarea
          value={data.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder={t.descriptionPlaceholder}
          className="field-textarea"
          rows={3}
        />
      </div>
    </div>
  )
}
