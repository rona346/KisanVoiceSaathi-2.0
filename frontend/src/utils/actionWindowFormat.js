import { getWeatherViewModel } from './weatherFormat.js';

const DECISIONS = new Set([
  'proceed_with_check',
  'wait',
  'avoid',
  'inspect_first',
  'weather_unavailable',
]);

export function getActionWindowViewModel(result, copy) {
  const panelCopy = copy?.actionWindow;
  if (!panelCopy || !result || typeof result !== 'object') return null;

  const decision = DECISIONS.has(result.decision)
    ? result.decision
    : 'weather_unavailable';
  const guidance = result.deterministic_guidance || {};
  const weather = getWeatherViewModel(
    result.weather_summary,
    Boolean(result.weather_summary),
    copy
  );
  const evidence = Array.isArray(result.rule_codes)
    ? result.rule_codes.map((code) => panelCopy.ruleCodes?.[code] || code)
    : [];

  return {
    decision,
    decisionLabel: panelCopy.decisionLabels?.[decision] || decision,
    title: guidance.title || panelCopy.resultTitle,
    summary: guidance.summary || '',
    steps: Array.isArray(guidance.steps) ? guidance.steps : [],
    recommendedDate: result.recommended_date || null,
    noDateLabel: panelCopy.noRecommendedDate,
    evidence,
    explanation:
      typeof result.explanation === 'string' && result.explanation.trim()
        ? result.explanation.trim()
        : null,
    explanationLabel: panelCopy.explanationLabel,
    evidenceLabel: panelCopy.evidenceLabel,
    dateLabel: panelCopy.recommendedDateLabel,
    unavailableMessage: panelCopy.weatherUnavailable,
    weather,
  };
}
