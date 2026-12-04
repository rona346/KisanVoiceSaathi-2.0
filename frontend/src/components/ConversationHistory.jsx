export function ConversationHistory({
  entries,
  consent = false,
  copy,
  allTranslations,
  isSpeechSupported,
  onRepeatEntry,
}) {
  const heading = consent
    ? copy.savedHistoryTitle || copy.historyTitle
    : copy.historyTitle;

  if (!Array.isArray(entries) || entries.length === 0) {
    const emptyMsg = consent
      ? copy.savedHistoryEmptyMsg || copy.historyEmptyMsg
      : copy.historyEmptyMsg;
    if (!emptyMsg) return null;

    return (
      <section className="history-section" aria-label={heading}>
        <h2 className="history-heading">{heading}</h2>
        <div className="history-empty-card">
          <p className="history-empty-text">{emptyMsg}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="history-section" aria-label={heading}>
      <h2 className="history-heading">{heading}</h2>
      <div className="history-list">
        {entries.map((item) => {
          const entryCopy = allTranslations?.[item.language] || copy;
          const entryTitle =
            entryCopy.advisoryCategories?.[item.advisory.category] ||
            item.advisory.title;
          const entryDisclaimer = item.advisory.is_demo_data
            ? entryCopy.demoDisclaimer || item.advisory.disclaimer
            : item.advisory.disclaimer;

          return (
            <article key={item.id} className="history-card">
              <div className="history-question-row">
                <span className="history-q-label">
                  {entryCopy.historyQuestionLabel}
                </span>
                <p className="history-q-text">“{item.question}”</p>
              </div>

              <div className="advisory-header">
                <h3 className="advisory-title">{entryTitle}</h3>
                {item.advisory.is_demo_data && (
                  <span className="demo-badge">{entryCopy.demoBadge}</span>
                )}
              </div>

              <p className="advisory-summary">{item.advisory.summary}</p>

              {Array.isArray(item.advisory.steps) &&
                item.advisory.steps.length > 0 && (
                  <ol className="advisory-steps">
                    {item.advisory.steps.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ol>
                )}

              <div className="history-footer">
                <button
                  type="button"
                  className="btn-secondary btn-compact"
                  onClick={() => onRepeatEntry(item)}
                  disabled={!isSpeechSupported}
                >
                  🔊 {entryCopy.repeatBtn}
                </button>
              </div>

              {entryDisclaimer && (
                <p className="advisory-disclaimer">{entryDisclaimer}</p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
