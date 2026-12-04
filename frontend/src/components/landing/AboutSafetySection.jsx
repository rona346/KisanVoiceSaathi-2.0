export function AboutSafetySection({ copy }) {
  const about = copy.website.about;

  return (
    <section id="about" className="landing-section landing-surface-mint">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">{about.eyebrow}</span>
          <h2 className="landing-section-title">{about.title}</h2>
          <p className="landing-section-subtitle">{about.description}</p>
          <span className="about-badge">{about.hackathonBadge}</span>
        </div>

        <div className="about-grid">
          <article className="about-card">
            <h3 className="about-card-title">🔒 {about.privacyTitle}</h3>
            <p className="about-card-text">{about.privacyText}</p>
          </article>

          <article className="about-card about-card-safety">
            <h3 className="about-card-title">🌾 {about.safetyTitle}</h3>
            <p className="about-card-text">{about.safetyText}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
