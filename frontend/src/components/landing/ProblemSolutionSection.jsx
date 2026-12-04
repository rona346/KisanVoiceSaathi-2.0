export function ProblemSolutionSection({ copy }) {
  const ps = copy.website.problemSolution;

  return (
    <section className="landing-section landing-surface-white">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">{ps.eyebrow}</span>
          <h2 className="landing-section-title">{ps.title}</h2>
        </div>

        <div className="ps-grid">
          <article className="ps-card ps-card-problem">
            <h3 className="ps-card-title">{ps.problemTitle}</h3>
            <ul className="ps-list">
              {ps.problemPoints.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </article>

          <article className="ps-card ps-card-solution">
            <h3 className="ps-card-title">{ps.solutionTitle}</h3>
            <ul className="ps-list">
              {ps.solutionPoints.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
