export function HowItWorksSection({ copy }) {
  const hiw = copy.website.howItWorks;

  return (
    <section id="how-it-works" className="landing-section landing-surface-white">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">{hiw.eyebrow}</span>
          <h2 className="landing-section-title">{hiw.title}</h2>
          <p className="landing-section-subtitle">{hiw.subtitle}</p>
        </div>

        <ol className="pipeline-grid">
          {hiw.steps.map((item, idx) => (
            <li key={item.step} className="pipeline-card">
              <div className="pipeline-step-top">
                <span className="pipeline-step-num">{item.step}</span>
                {idx < hiw.steps.length - 1 && (
                  <span className="pipeline-connector" aria-hidden="true">
                    →
                  </span>
                )}
              </div>
              <h3 className="pipeline-step-title">{item.title}</h3>
              <p className="pipeline-step-desc">{item.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
