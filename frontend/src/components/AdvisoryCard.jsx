import { getWeatherViewModel } from '../utils/weatherFormat';

export function AdvisoryCard({
  advisory,
  isLoading,
  error,
  hasWeatherDistrict = false,
  isLoadingWeather = false,
  isSpeechSupported,
  isSpeaking,
  speechError,
  copy,
  onRepeat,
  onStopSpeaking,
  onAskAnother,
  onRetry,
}) {
  if (isLoading) {
    const loadingText =
      isLoadingWeather && copy.weatherSummary?.loadingHint
        ? copy.weatherSummary.loadingHint
        : copy.advisoryLoading;
    return (
      <section className="advisory-card loading" aria-live="polite">
        <div className="advisory-loading-row">
          <span className="advisory-spinner" aria-hidden="true" />
          <p className="advisory-status">{loadingText}</p>
        </div>
        <div className="advisory-skeleton" aria-hidden="true">
          <span className="skeleton-line skeleton-line-lg" />
          <span className="skeleton-line skeleton-line-md" />
          <span className="skeleton-line skeleton-line-sm" />
        </div>
      </section>
    );
  }

  if (error) {
    const errorMessage =
      error === 'timeout' && copy.advisoryTimeoutError
        ? copy.advisoryTimeoutError
        : copy.advisoryError;
    return (
      <section className="advisory-card error" role="alert">
        <div className="advisory-error-row">
          <span className="advisory-error-icon" aria-hidden="true">
            ⚠️
          </span>
          <p className="advisory-error-text">{errorMessage}</p>
        </div>
        {typeof onRetry === 'function' && (
          <div className="error-actions">
            <button
              type="button"
              className="btn-secondary btn-compact"
              onClick={onRetry}
              disabled={isLoading}
            >
              🔄 {copy.retryBtn}
            </button>
          </div>
        )}
      </section>
    );
  }

  if (!advisory) {
    return null;
  }

  const advisoryTitle =
    copy.advisoryCategories?.[advisory.category] || advisory.title;
  const advisoryDisclaimer = advisory.is_demo_data
    ? copy.demoDisclaimer || advisory.disclaimer
    : advisory.disclaimer;

  const ttsNotice = !isSpeechSupported
    ? copy.ttsUnsupportedMsg
    : speechError === 'no-voice'
      ? copy.ttsNoVoiceMsg
      : speechError === 'synthesis-error'
        ? copy.ttsErrorMsg
        : null;

  const weatherView = getWeatherViewModel(
    advisory.weather_summary,
    hasWeatherDistrict,
    copy
  );

  return (
    <section className="advisory-card" aria-live="polite">
      <div className="advisory-header">
        <h2 className="advisory-title">{advisoryTitle}</h2>
        <div className="advisory-badges">
          {isSpeaking && (
            <span className="speaking-pill">{copy.stateSpeaking}</span>
          )}
          {advisory.is_demo_data && (
            <span className="demo-badge">{copy.demoBadge}</span>
          )}
        </div>
      </div>

      <p className="advisory-summary">{advisory.summary}</p>

      {Array.isArray(advisory.steps) && advisory.steps.length > 0 && (
        <ol className="advisory-steps">
          {advisory.steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      )}

      {weatherView.status === 'available' && (
        <div className="weather-panel" aria-label={weatherView.title}>
          <div className="weather-panel-header">
            <span className="weather-panel-title">
              🌦️ {weatherView.title} — {weatherView.location}
            </span>
            <span className="weather-source-badge">
              {weatherView.sourceBadge}
            </span>
          </div>

          <p className="weather-section-label">{weatherView.currentLabel}</p>
          <div className="weather-current-grid">
            {weatherView.metrics.map((metric) => (
              <div key={metric.label} className="weather-metric-box">
                <span className="weather-metric-label">{metric.label}</span>
                <span className="weather-metric-value">{metric.value}</span>
              </div>
            ))}
          </div>

          {weatherView.forecast.length > 0 && (
            <>
              <p className="weather-section-label">
                {weatherView.forecastLabel}
              </p>
              <div className="weather-forecast-list">
                {weatherView.forecast.map((day) => (
                  <div key={day.date} className="weather-forecast-row">
                    <span className="weather-forecast-date">{day.date}</span>
                    <span className="weather-forecast-temp">
                      {day.tempRange}
                    </span>
                    <span className="weather-forecast-rain">
                      {day.rainProb} ({day.rainMm})
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {weatherView.status === 'unavailable' && (
        <p className="weather-unavailable-note" role="status">
          {weatherView.message}
        </p>
      )}

      <div className="advisory-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={onRepeat}
          disabled={!isSpeechSupported}
        >
          🔊 {copy.repeatBtn}
        </button>

        {isSpeaking && (
          <button
            type="button"
            className="btn-danger"
            onClick={onStopSpeaking}
          >
            ⏹ {copy.stopAudioBtn}
          </button>
        )}

        <button
          type="button"
          className="btn-primary"
          onClick={onAskAnother}
        >
          {copy.askAnotherBtn}
        </button>
      </div>

      {ttsNotice && (
        <p className="tts-notice" role="status">
          {ttsNotice}
        </p>
      )}

      {advisoryDisclaimer && (
        <p className="advisory-disclaimer">{advisoryDisclaimer}</p>
      )}
    </section>
  );
}
