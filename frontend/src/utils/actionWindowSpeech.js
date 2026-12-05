const VERIFIED_EXPLANATION_PROVIDERS = new Set(['gemini', 'openrouter']);

export function getVerifiedActionWindowExplanation(result) {
  if (!result || !VERIFIED_EXPLANATION_PROVIDERS.has(result.explanation_provider)) {
    return '';
  }

  return typeof result.explanation === 'string' ? result.explanation.trim() : '';
}

export function buildActionWindowSpeechText(result, copy) {
  if (!result || result.decision === 'weather_unavailable') {
    return '';
  }

  const guidance = result.deterministic_guidance;
  if (!guidance || typeof guidance !== 'object') {
    return '';
  }

  const parts = [guidance.title, guidance.summary];
  if (result.recommended_date && copy?.actionWindow?.recommendedDateLabel) {
    parts.push(`${copy.actionWindow.recommendedDateLabel}: ${result.recommended_date}`);
  }
  if (Array.isArray(guidance.steps)) {
    parts.push(...guidance.steps);
  }

  const verifiedExplanation = getVerifiedActionWindowExplanation(result);
  if (verifiedExplanation) {
    parts.push(verifiedExplanation);
  }

  return parts
    .filter((part) => typeof part === 'string' && part.trim())
    .join('. ');
}
