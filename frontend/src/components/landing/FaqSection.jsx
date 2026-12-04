import { useState } from 'react';

export function FaqSection({ copy }) {
  const faq = copy.website.faq;
  const [openId, setOpenId] = useState(faq.items[0]?.id || null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="landing-section landing-surface-white">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">{faq.eyebrow}</span>
          <h2 className="landing-section-title">{faq.title}</h2>
        </div>

        <div className="faq-list">
          {faq.items.map((item) => {
            const isOpen = openId === item.id;
            const btnId = `faq-btn-${item.id}`;
            const panelId = `faq-panel-${item.id}`;

            return (
              <div
                key={item.id}
                className={`faq-item ${isOpen ? 'open' : ''}`}
              >
                <h3 className="faq-question-heading">
                  <button
                    type="button"
                    id={btnId}
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                  >
                    <span className="faq-question-text">{item.question}</span>
                    <span className="faq-chevron" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  className="faq-panel"
                  hidden={!isOpen}
                >
                  <p className="faq-answer-text">{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
