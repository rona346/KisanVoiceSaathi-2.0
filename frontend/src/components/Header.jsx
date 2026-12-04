export function Header({
  appName,
  tagline,
  language,
  onToggleLanguage,
  backHref,
  backLabel,
}) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-icon" aria-hidden="true">
          🌾
        </span>
        <div>
          <h1 className="brand-title">{appName}</h1>
          <p className="brand-tagline">{tagline}</p>
        </div>
      </div>

      <div className="app-header-actions">
        {backHref && backLabel && (
          <a href={backHref} className="header-back-link">
            {backLabel}
          </a>
        )}

        <div className="lang-toggle" role="group" aria-label="Language toggle">
        <button
          type="button"
          className={`lang-btn ${language === 'hi' ? 'active' : ''}`}
          onClick={() => onToggleLanguage('hi')}
          aria-pressed={language === 'hi'}
        >
          हिंदी
        </button>
        <button
          type="button"
          className={`lang-btn ${language === 'en' ? 'active' : ''}`}
          onClick={() => onToggleLanguage('en')}
          aria-pressed={language === 'en'}
        >
          English
        </button>
        </div>
      </div>
    </header>
  );
}
