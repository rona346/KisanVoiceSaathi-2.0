export function FeaturesSection({ copy }) {
  const features = copy.website.features;

  return (
    <section id="features" className="landing-section landing-surface-meadow">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">{features.eyebrow}</span>
          <h2 className="landing-section-title">{features.title}</h2>
          <p className="landing-section-subtitle">{features.subtitle}</p>
        </div>

        <div className="features-grid">
          {features.items.map((item) => (
            <article key={item.id} className="feature-card">
              <div className="feature-icon" aria-hidden="true">
                {item.icon}
              </div>
              <h3 className="feature-title">{item.title}</h3>
              <p className="feature-description">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
