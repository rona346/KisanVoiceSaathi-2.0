import { useState } from 'react';

function scrollToSection(event, sectionId, onNavigate) {
  event.preventDefault();
  const target = document.getElementById(sectionId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (typeof onNavigate === 'function') {
    onNavigate();
  }
}

export function SiteNavbar({ copy, language, onToggleLanguage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = copy.website.nav;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-navbar">
      <div className="landing-container site-navbar-inner">
        <a
          href="#/"
          className="site-brand"
          onClick={(e) => {
            if (window.location.hash === '#/' || !window.location.hash) {
              scrollToSection(e, 'landing-top', closeMenu);
            }
          }}
        >
          <span className="site-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
              <rect width="36" height="36" rx="10" fill="#1b5e20" />
              <path
                d="M25.5 10.5C17.2 10.5 12 15.2 12 23c0 .7.1 1.4.2 2.1 1-5 4.6-8.6 10.3-10.1-4.1 2-6.7 5.2-7.8 9.8.8.3 1.7.5 2.6.5 5.7 0 9.2-4.4 9.2-12.5 0-.8-.1-1.5-.2-2.3h-.8z"
                fill="#ffffff"
              />
            </svg>
          </span>
          <span className="site-brand-text">
            <span className="site-brand-title">{nav.brandTitle}</span>
            <span className="site-brand-edition">{nav.edition}</span>
          </span>
        </a>

        <button
          type="button"
          className="site-nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-nav-links"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="site-nav-toggle-bar" />
          <span className="site-nav-toggle-bar" />
          <span className="site-nav-toggle-bar" />
        </button>

        <nav
          id="site-nav-links"
          className={`site-nav-group ${menuOpen ? 'open' : ''}`}
          aria-label="Primary"
        >
          <ul className="site-nav-links">
            <li>
              <a
                href="#landing-top"
                onClick={(e) => scrollToSection(e, 'landing-top', closeMenu)}
              >
                {nav.home}
              </a>
            </li>
            <li>
              <a
                href="#features"
                onClick={(e) => scrollToSection(e, 'features', closeMenu)}
              >
                {nav.features}
              </a>
            </li>
            <li>
              <a
                href="#how-it-works"
                onClick={(e) => scrollToSection(e, 'how-it-works', closeMenu)}
              >
                {nav.howItWorks}
              </a>
            </li>
            <li>
              <a
                href="#about"
                onClick={(e) => scrollToSection(e, 'about', closeMenu)}
              >
                {nav.about}
              </a>
            </li>
            <li>
              <a
                href="#faq"
                onClick={(e) => scrollToSection(e, 'faq', closeMenu)}
              >
                {nav.faq}
              </a>
            </li>
          </ul>

          <div className="site-nav-actions">
            <div className="lang-toggle" role="group" aria-label="Language">
              <button
                type="button"
                className={`lang-btn ${language === 'hi' ? 'active' : ''}`}
                onClick={() => {
                  onToggleLanguage('hi');
                  closeMenu();
                }}
                aria-pressed={language === 'hi'}
              >
                हिंदी
              </button>
              <button
                type="button"
                className={`lang-btn ${language === 'en' ? 'active' : ''}`}
                onClick={() => {
                  onToggleLanguage('en');
                  closeMenu();
                }}
                aria-pressed={language === 'en'}
              >
                English
              </button>
            </div>

            <a
              href="#/assistant"
              className="btn-cta-primary site-nav-cta"
              onClick={closeMenu}
            >
              {nav.tryAssistant}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
