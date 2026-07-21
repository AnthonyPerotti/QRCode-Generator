import { useLanguage } from '../../contexts/LanguageContext'
import type { WifiData } from '../../types'

interface Props {
  data: WifiData
  onChange: (d: WifiData) => void
}

export function WifiInput({ data, onChange }: Props) {
  const { t } = useLanguage()

  function set<K extends keyof WifiData>(key: K, value: WifiData[K]) {
    onChange({ ...data, [key]: value })
  }

  return (
    <div className="space-y-4">
      <div className="field-group">
        <label className="field-label">{t.ssid}</label>
        <input
          type="text"
          value={data.ssid}
          onChange={(e) => set('ssid', e.target.value)}
          placeholder={t.ssidPlaceholder}
          className="field-input"
        />
      </div>

      <div className="field-group">
        <label className="field-label">{t.wifiPassword}</label>
        <input
          type="text"
          value={data.password}
          onChange={(e) => set('password', e.target.value)}
          placeholder={t.wifiPasswordPlaceholder}
          className="field-input"
        />
      </div>

      <div className="field-row">
        <div className="field-group flex-1">
          <label className="field-label">{t.security}</label>
          <select
            value={data.security}
            onChange={(e) => set('security', e.target.value as WifiData['security'])}
            className="field-select"
          >
            <option value="WPA">WPA / WPA2</option>
            <option value="WEP">WEP</option>
            <option value="nopass">None</option>
          </select>
        </div>
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={data.hidden}
          onChange={(e) => set('hidden', e.target.checked)}
          className="field-checkbox"
        />
        <span className="text-sm text-[var(--text-secondary)]">{t.hiddenNetwork}</span>
      </label>
    </div>
  )
}
