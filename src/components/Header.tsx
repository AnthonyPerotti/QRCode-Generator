import { useLanguage } from '../contexts/LanguageContext'

export function Header() {
  const { t, language, setLanguage } = useLanguage()

  function toggle() {
    setLanguage(language === 'en' ? 'pt' : 'en')
  }

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
              <rect x="3" y="3" width="8" height="8" rx="1.5" fill="currentColor" />
              <rect x="13" y="3" width="8" height="8" rx="1.5" fill="currentColor" opacity="0.7" />
              <rect x="3" y="13" width="8" height="8" rx="1.5" fill="currentColor" opacity="0.7" />
              <rect x="15" y="15" width="2" height="2" fill="currentColor" />
              <rect x="19" y="15" width="2" height="2" fill="currentColor" />
              <rect x="15" y="19" width="6" height="2" fill="currentColor" />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">{t.appName}</h1>
            <p className="brand-subtitle">{t.appSubtitle}</p>
          </div>
        </div>

        <button
          onClick={toggle}
          className="lang-btn"
          aria-label={language === 'en' ? 'Switch to Portuguese' : 'Mudar para Inglês'}
          title={language === 'en' ? 'Switch to Portuguese' : 'Mudar para Inglês'}
        >
          <span className="text-base leading-none" aria-hidden="true">
            {language === 'en' ? '🇧🇷' : '🇬🇧'}
          </span>
          <span className="text-xs font-semibold">{language === 'en' ? 'PT' : 'EN'}</span>
        </button>
      </div>
    </header>
  )
}
