import assert from 'node:assert/strict';
import test from 'node:test';

import { buildActionWindowSpeechText, getVerifiedActionWindowExplanation } from './actionWindowSpeech.js';

const englishCopy = { actionWindow: { recommendedDateLabel: 'Recommended date' } };
const hindiCopy = { actionWindow: { recommendedDateLabel: 'अनुशंसित तारीख' } };
const result = {
  decision: 'proceed_with_check',
  recommended_date: '2026-12-06',
  deterministic_guidance: {
    title: 'Suitable with checks',
    summary: 'The weather window is suitable.',
    steps: ['Check soil moisture first.'],
  },
};

test('action-window speech puts deterministic guidance before a verified provider explanation', () => {
  const speech = buildActionWindowSpeechText({
    ...result,
    explanation_provider: 'gemini',
    explanation: 'Use the cool morning hours.',
  }, englishCopy);

  assert.match(speech, /^Suitable with checks\. The weather window is suitable\./);
  assert.ok(speech.indexOf('Check soil moisture first.') < speech.indexOf('Use the cool morning hours.'));
  assert.match(speech, /Recommended date: 2026-12-06/);
});

test('action-window speech ignores unverified provider output', () => {
  const unverified = {
    ...result,
    explanation_provider: 'deterministic',
    explanation: 'Mix two chemicals before spraying.',
  };
  assert.equal(getVerifiedActionWindowExplanation(unverified), '');
  assert.doesNotMatch(buildActionWindowSpeechText(unverified, englishCopy), /Mix two chemicals/);
});

test('action-window speech does not speak weather-unavailable responses', () => {
  assert.equal(buildActionWindowSpeechText({
    ...result,
    decision: 'weather_unavailable',
    explanation_provider: 'gemini',
    explanation: 'This must not be spoken.',
  }, englishCopy), '');
});

test('action-window speech keeps Hindi deterministic wording and labels', () => {
  const speech = buildActionWindowSpeechText({
    ...result,
    deterministic_guidance: {
      title: 'जांच के साथ अनुकूल',
      summary: 'मौसम की स्थिति अनुकूल है।',
      steps: ['पहले मिट्टी की नमी जांचें।'],
    },
  }, hindiCopy);

  assert.match(speech, /^जांच के साथ अनुकूल\. मौसम की स्थिति अनुकूल है।/);
  assert.match(speech, /अनुशंसित तारीख: 2026-12-06/);
});
