export function VoiceControl({
  isSupported,
  isListening,
  isSpeaking,
  errorType,
  copy,
  onToggleSpeak,
}) {
  const fallbackMessage = !isSupported
    ? copy.unsupportedMsg
    : errorType === 'permission-denied'
      ? copy.permissionDeniedMsg
      : errorType === 'no-speech'
        ? copy.noSpeechMsg
        : errorType === 'generic'
          ? copy.genericErrorMsg
          : null;

  const statusText = isListening
    ? copy.stateListening
    : isSpeaking
      ? copy.stateSpeaking
      : copy.stateIdle;

  const statusClass = isListening
    ? 'listening'
    : isSpeaking
      ? 'speaking'
      : 'idle';

  return (
    <section
      className="voice-section"
      aria-label={copy.voiceSectionLabel || 'Voice input'}
    >
      <div className={`voice-state-pill ${statusClass}`} aria-live="polite">
        <span className="voice-state-dot" aria-hidden="true" />
        <span>{statusText}</span>
      </div>

      {!isSupported && fallbackMessage && (
        <div className="fallback-alert" role="alert">
          <span className="fallback-icon" aria-hidden="true">
            ⚠️
          </span>
          <p>{fallbackMessage}</p>
        </div>
      )}

      <button
        type="button"
        className={`mic-button ${isListening ? 'listening' : ''}`}
        onClick={onToggleSpeak}
        disabled={!isSupported}
        aria-pressed={isListening}
      >
        <span className="mic-circle" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="36"
            height="36"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a1 1 0 1 0-2 0 3 3 0 0 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11z" />
          </svg>
        </span>
        <span className="mic-label">
          {isListening ? copy.listeningLabel : copy.micLabel}
        </span>
        <span className="mic-sublabel">
          {isListening ? copy.listeningSubLabel : copy.micSubLabel}
        </span>
      </button>

      <p className="mic-hint">{copy.micHint}</p>

      {isSupported && fallbackMessage && (
        <div className="fallback-alert" role="alert">
          <span className="fallback-icon" aria-hidden="true">
            ⚠️
          </span>
          <p>{fallbackMessage}</p>
        </div>
      )}
    </section>
  );
}
