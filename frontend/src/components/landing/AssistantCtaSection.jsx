export function AssistantCtaSection({ copy }) {
  const cta = copy.website.assistantCta;

  return (
    <section id="try-assistant" className="landing-section landing-cta-band">
      <div className="landing-container landing-cta-inner">
        <div className="landing-cta-copy">
          <span className="landing-eyebrow landing-eyebrow-light">
            {cta.eyebrow}
          </span>
          <h2 className="landing-cta-title">{cta.title}</h2>
          <p className="landing-cta-subtitle">{cta.subtitle}</p>
          <p className="landing-cta-note">{cta.browserNote}</p>
        </div>
      </div>
    </section>
  );
}
