export function HelpContactSection({ copy }) {
  const help = copy.website.helpContact;

  return (
    <section id="contact" className="landing-section landing-surface-meadow">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">{help.eyebrow}</span>
          <h2 className="landing-section-title">{help.title}</h2>
          <p className="landing-section-subtitle">{help.subtitle}</p>
        </div>

        <div className="contact-grid">
          <article className="contact-card">
            <h3 className="contact-card-title">🌾 {help.fieldCard.title}</h3>
            <p className="contact-card-desc">{help.fieldCard.description}</p>
          </article>

          <article className="contact-card">
            <h3 className="contact-card-title">
              🎙️ {help.assistantCard.title}
            </h3>
            <p className="contact-card-desc">
              {help.assistantCard.description}
            </p>
            <div className="contact-card-action">
              <a href="#/assistant" className="btn-cta-primary">
                {help.assistantCard.ctaLabel} →
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
