export function TranscriptBox({
  transcript,
  interimTranscript,
  isListening,
  isSubmitting,
  copy,
  onChangeTranscript,
  onClear,
  onSubmitQuestion,
}) {
  const displayText = isListening ? interimTranscript || transcript : transcript;
  const hasText = Boolean(displayText.trim());
  const showCharCounter = displayText.length > 400;

  return (
    <section className="transcript-card" aria-live="polite">
      <div className="transcript-header">
        <label htmlFor="question-input" className="transcript-title">
          {copy.transcriptTitle}
        </label>
        {isListening && (
          <span className="listening-pill">{copy.listeningLive}</span>
        )}
      </div>

      <div className={`transcript-body ${hasText ? 'has-text' : ''}`}>
        <textarea
          id="question-input"
          className="transcript-textarea"
          rows={3}
          maxLength={500}
          value={displayText}
          onChange={(e) => onChangeTranscript(e.target.value)}
          placeholder={copy.transcriptPlaceholder}
          readOnly={isListening}
          disabled={isSubmitting}
          aria-label={copy.transcriptTitle}
        />
      </div>

      {showCharCounter && (
        <div className="transcript-counter" aria-live="polite">
          {displayText.length}/500
        </div>
      )}

      {hasText && !isListening && (
        <>
          {copy.transcriptSubmitHint && (
            <p className="transcript-submit-hint">{copy.transcriptSubmitHint}</p>
          )}
          <div className="transcript-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClear}
              disabled={isSubmitting}
            >
              {copy.clearBtn}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={onSubmitQuestion}
              disabled={isSubmitting}
            >
              {copy.processBtn}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
