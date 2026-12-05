import { getActionWindowViewModel } from '../utils/actionWindowFormat';

export function ActionWindowCard({
  result,
  selectedAction,
  isLoading,
  error,
  copy,
  onSelectAction,
  onRetry,
  isSpeechSupported,
  isSpeaking,
  onSpeak,
  onStopSpeaking,
}) {
  const panelCopy = copy?.actionWindow;
  if (!panelCopy) return null;

  const view = getActionWindowViewModel(result, copy);
  const errorMessage =
    error === 'timeout' ? panelCopy.timeoutError : panelCopy.error;

  return (
    <section className="advisory-card" aria-label={panelCopy.title}>
      <div className="advisory-header">
        <h2 className="advisory-title">🌦️ {panelCopy.title}</h2>
      </div>
      <p className="advisory-summary">{panelCopy.subtitle}</p>

      <div className="chips-grid" aria-label={panelCopy.actionSelectorLabel}>
        {panelCopy.actions.map((action) => (
          <button
            key={action.id}
            type="button"
            className={`sample-chip ${selectedAction === action.id ? 'selected' : ''}`}
            onClick={() => onSelectAction(action.id)}
            disabled={isLoading}
            aria-pressed={selectedAction === action.id}
          >
            <span className="sample-chip-category">{action.icon} {action.label}</span>
            <span className="sample-chip-question">{action.hint}</span>
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="advisory-loading-row" aria-live="polite">
          <span className="advisory-spinner" aria-hidden="true" />
          <p className="advisory-status">{panelCopy.loading}</p>
        </div>
      )}

      {!isLoading && error && (
        <div className="fallback-alert" role="alert">
          <span className="fallback-icon" aria-hidden="true">⚠️</span>
          <p>{errorMessage}</p>
          {selectedAction && (
            <div className="error-actions">
              <button type="button" className="btn-secondary btn-compact" onClick={onRetry}>
                🔄 {copy.retryBtn}
              </button>
            </div>
          )}
        </div>
      )}

      {!isLoading && !error && view?.decision === 'weather_unavailable' && (
        <div role="status">
          <h3 className="advisory-title">{view.title}</h3>
          {view.summary && <p className="advisory-summary">{view.summary}</p>}
          <p className="weather-unavailable-note">{view.unavailableMessage}</p>
          {view.evidence.length > 0 && (
            <ul className="advisory-steps">
              {view.evidence.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
        </div>
      )}

      {!isLoading && !error && view && view.decision !== 'weather_unavailable' && (
        <div aria-live="polite">
          <div className="advisory-header">
            <h3 className="advisory-title">{view.title}</h3>
            <span className="weather-source-badge">{view.decisionLabel}</span>
          </div>
          {view.summary && <p className="advisory-summary">{view.summary}</p>}

          {view.recommendedDate ? (
            <p className="weather-section-label">
              {view.dateLabel}: <strong>{view.recommendedDate}</strong>
            </p>
          ) : (
            <p className="weather-unavailable-note" role="status">{view.noDateLabel}</p>
          )}

          {view.steps.length > 0 && (
            <ol className="advisory-steps">
              {view.steps.map((step, index) => <li key={index}>{step}</li>)}
            </ol>
          )}

          <p className="advisory-disclaimer">{panelCopy.safetyNotice}</p>

          {view.explanation && (
            <p className="advisory-disclaimer">
              <strong>{view.explanationLabel}:</strong> {view.explanation}
            </p>
          )}

          <div className="advisory-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onSpeak}
              disabled={!isSpeechSupported || !onSpeak}
            >
              {panelCopy.speakResultBtn}
            </button>
            {isSpeaking && (
              <button type="button" className="secondary-button" onClick={onStopSpeaking}>
                {copy.stopAudioBtn}
              </button>
            )}
          </div>

          {view.evidence.length > 0 && (
            <>
              <p className="weather-section-label">{view.evidenceLabel}</p>
              <ul className="advisory-steps">
                {view.evidence.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </>
          )}

          {view.weather.status === 'available' && (
            <div className="weather-panel" aria-label={view.weather.title}>
              <div className="weather-panel-header">
                <span className="weather-panel-title">
                  {view.weather.title} — {view.weather.location}
                </span>
                <span className="weather-source-badge">{view.weather.sourceBadge}</span>
              </div>
              <div className="weather-current-grid">
                {view.weather.metrics.map((metric) => (
                  <div key={metric.label} className="weather-metric-box">
                    <span className="weather-metric-label">{metric.label}</span>
                    <span className="weather-metric-value">{metric.value}</span>
                  </div>
                ))}
              </div>
              {view.weather.forecast.length > 0 && (
                <div className="weather-forecast-list">
                  {view.weather.forecast.map((day) => (
                    <div key={day.date} className="weather-forecast-row">
                      <span className="weather-forecast-date">{day.date}</span>
                      <span className="weather-forecast-temp">{day.tempRange}</span>
                      <span className="weather-forecast-rain">{day.rainProb} ({day.rainMm})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
