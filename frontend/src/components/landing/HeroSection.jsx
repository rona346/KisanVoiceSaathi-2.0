function scrollToHowItWorks(event) {
  event.preventDefault();
  const target = document.getElementById('how-it-works');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function HeroSection({ copy }) {
  const hero = copy.website.hero;

  return (
    <section id="landing-top" className="landing-hero">
      <div className="landing-container landing-hero-grid">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow">{hero.eyebrow}</span>
          <h1 className="landing-hero-title">{hero.title}</h1>
          <p className="landing-hero-subtitle">{hero.subtitle}</p>

          <div className="landing-hero-actions">
            <a href="#/assistant" className="btn-cta-primary btn-cta-lg">
              {hero.primaryCta} →
            </a>
            <a
              href="#how-it-works"
              className="btn-cta-secondary btn-cta-lg"
              onClick={scrollToHowItWorks}
            >
              {hero.secondaryCta}
            </a>
          </div>

          <ul className="landing-trust-list">
            {hero.trustItems.map((item, idx) => (
              <li key={idx} className="landing-trust-item">
                <span className="landing-trust-dot" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="landing-hero-visual">
          <svg
            className="hero-field-svg"
            viewBox="0 0 520 340"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="heroSky" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#e8f5e9" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
              <linearGradient id="heroHill1" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2e7d32" />
                <stop offset="100%" stopColor="#4caf50" />
              </linearGradient>
              <linearGradient id="heroHill2" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1b5e20" />
                <stop offset="100%" stopColor="#2e7d32" />
              </linearGradient>
            </defs>
            <rect width="520" height="340" rx="24" fill="url(#heroSky)" />
            <circle cx="425" cy="74" r="34" fill="#fff8e1" stroke="#ffe082" strokeWidth="3" />
            <circle cx="425" cy="74" r="52" stroke="#ffe082" strokeWidth="1.5" strokeDasharray="5 5" />
            <path
              d="M0 225 C120 175 230 245 360 195 C430 170 480 185 520 205 L520 340 L0 340 Z"
              fill="#c8e6c9"
            />
            <path
              d="M0 250 C140 215 260 270 390 225 C450 205 490 215 520 230 L520 340 L0 340 Z"
              fill="url(#heroHill1)"
              opacity="0.9"
            />
            <path
              d="M0 286 C160 255 310 300 520 262 L520 340 L0 340 Z"
              fill="url(#heroHill2)"
            />
            <path
              d="M68 92 C92 64 134 64 158 92"
              stroke="#2e7d32"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.35"
            />
            <path
              d="M84 106 C100 88 126 88 142 106"
              stroke="#2e7d32"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.55"
            />
          </svg>

          <div className="hero-preview-card">
            <div className="hero-preview-top">
              <span className="hero-preview-label">{hero.previewLabel}</span>
              <span className="hero-preview-cat">{hero.previewCategory}</span>
            </div>
            <p className="hero-preview-summary">{hero.previewSummary}</p>
            <div className="hero-preview-weather">
              <span aria-hidden="true">🌦️</span>
              <span>{hero.previewWeather}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
