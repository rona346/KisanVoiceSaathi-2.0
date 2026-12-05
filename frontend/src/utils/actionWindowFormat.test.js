import test from 'node:test';
import assert from 'node:assert/strict';

import { TRANSLATIONS } from '../data/translations.js';
import { getActionWindowViewModel } from './actionWindowFormat.js';

const WEATHER = {
  location: 'Udaipur',
  source: 'open-meteo',
  current: { temp_c: 28.4, humidity_pct: 54, precipitation_mm: 0, wind_kmh: 11.6 },
  forecast: [{ date: '2026-12-06', temp_min_c: 14, temp_max_c: 29, rain_prob_pct: 10, rain_mm: 0, wind_max_kmh: 14 }],
};

test('formats a deterministic action window with evidence, explanation, and weather', () => {
  const view = getActionWindowViewModel({
    decision: 'proceed_with_check',
    recommended_date: '2026-12-06',
    rule_codes: ['ACTION_SPRAYING', 'CHECK_LABEL_AND_KVK'],
    deterministic_guidance: { title: 'Weather window', summary: 'Low weather risk.', steps: ['Check the label.'] },
    explanation: 'Rain and wind are below the screening thresholds.',
    weather_summary: WEATHER,
  }, TRANSLATIONS.en);

  assert.equal(view.decisionLabel, 'Proceed with checks');
  assert.equal(view.recommendedDate, '2026-12-06');
  assert.equal(view.evidence[1], 'Check the registered product label and KVK guidance');
  assert.equal(view.explanation, 'Rain and wind are below the screening thresholds.');
  assert.equal(view.weather.status, 'available');
  assert.equal(view.weather.metrics[0].value, '28.4°C');
});

test('formats weather-unavailable as a non-actionable state', () => {
  const view = getActionWindowViewModel({
    decision: 'weather_unavailable',
    recommended_date: null,
    rule_codes: ['WEATHER_UNAVAILABLE'],
    deterministic_guidance: { title: 'Unavailable', summary: 'No guess.', steps: [] },
    weather_summary: null,
  }, TRANSLATIONS.hi);

  assert.equal(view.decision, 'weather_unavailable');
  assert.equal(view.recommendedDate, null);
  assert.equal(view.weather.status, 'hidden');
  assert.equal(view.unavailableMessage, TRANSLATIONS.hi.actionWindow.weatherUnavailable);
});

test('uses the active language for action, decision, and safety labels', () => {
  const result = {
    decision: 'proceed_with_check',
    recommended_date: '2026-12-06',
    rule_codes: ['ACTION_SPRAYING'],
    deterministic_guidance: { title: 'Ready', summary: 'Low risk.', steps: [] },
    weather_summary: WEATHER,
  };
  const english = getActionWindowViewModel(result, TRANSLATIONS.en);
  const hindi = getActionWindowViewModel(result, TRANSLATIONS.hi);

  assert.equal(TRANSLATIONS.en.actionWindow.actions.find((action) => action.id === 'spraying').label, 'Spraying');
  assert.equal(TRANSLATIONS.hi.actionWindow.actions.find((action) => action.id === 'spraying').label, 'छिड़काव');
  assert.notEqual(english.decisionLabel, hindi.decisionLabel);
  assert.match(TRANSLATIONS.en.actionWindow.safetyNotice, /chemical doses/);
  assert.match(TRANSLATIONS.hi.actionWindow.safetyNotice, /रसायन की मात्रा/);
});
