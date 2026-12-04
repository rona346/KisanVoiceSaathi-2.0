function scrollToSection(event, sectionId) {
  event.preventDefault();
  const target = document.getElementById(sectionId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function LandingFooter({ copy }) {
  const nav = copy.website.nav;
  const footer = copy.website.footer;

  return (
    <footer className="landing-footer">
      <div className="landing-container landing-footer-grid">
        <div className="landing-footer-brand">
          <div className="landing-footer-title-row">
            <span className="landing-footer-brand-name">{nav.brandTitle}</span>
            <span className="landing-footer-edition">{footer.edition}</span>
          </div>
          <p className="landing-footer-tagline">{footer.tagline}</p>
          <p className="landing-footer-note">{footer.safetyNote}</p>
          <p className="landing-footer-note">{footer.privacyNote}</p>
        </div>

        <div className="landing-footer-links">
          <h3 className="landing-footer-heading">{footer.linksTitle}</h3>
          <ul>
            <li>
              <a
                href="#landing-top"
                onClick={(e) => scrollToSection(e, 'landing-top')}
              >
                {nav.home}
              </a>
            </li>
            <li>
              <a
                href="#features"
                onClick={(e) => scrollToSection(e, 'features')}
              >
                {nav.features}
              </a>
            </li>
            <li>
              <a
                href="#how-it-works"
                onClick={(e) => scrollToSection(e, 'how-it-works')}
              >
                {nav.howItWorks}
              </a>
            </li>
            <li>
              <a
                href="#about"
                onClick={(e) => scrollToSection(e, 'about')}
              >
                {nav.about}
              </a>
            </li>
            <li>
              <a
                href="#faq"
                onClick={(e) => scrollToSection(e, 'faq')}
              >
                {nav.faq}
              </a>
            </li>
            <li>
              <a href="#/assistant">{nav.tryAssistant}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="landing-container landing-footer-bottom">
        <span>{footer.copyright}</span>
      </div>
    </footer>
  );
}
