import test from 'node:test';
import assert from 'node:assert/strict';

import { TRANSLATIONS } from '../data/translations.js';
import { getWeatherViewModel } from './weatherFormat.js';

const SAMPLE_WEATHER = {
  location: 'Udaipur',
  source: 'open-meteo',
  current: {
    temp_c: 28.4,
    humidity_pct: 54,
    precipitation_mm: 0.2,
    wind_kmh: 11.6,
  },
  forecast: [
    {
      date: '2026-12-01',
      temp_min_c: 14.2,
      temp_max_c: 29.1,
      rain_prob_pct: 75,
      rain_mm: 4.6,
      wind_max_kmh: 15.0,
    },
  ],
};

test('renders Hindi and English weather labels when weather_summary is present', () => {
  const hiView = getWeatherViewModel(SAMPLE_WEATHER, true, TRANSLATIONS.hi);
  assert.equal(hiView.status, 'available');
  assert.equal(hiView.title, 'लाइव मौसम');
  assert.equal(hiView.location, 'Udaipur');
  assert.equal(hiView.metrics[0].label, 'तापमान');
  assert.equal(hiView.metrics[0].value, '28.4°C');
  assert.equal(hiView.forecast.length, 1);
  assert.ok(hiView.forecast[0].rainProb.includes('बारिश संभावना'));

  const enView = getWeatherViewModel(SAMPLE_WEATHER, true, TRANSLATIONS.en);
  assert.equal(enView.status, 'available');
  assert.equal(enView.title, 'Live Weather');
  assert.equal(enView.metrics[1].label, 'Humidity');
  assert.equal(enView.metrics[1].value, '54%');
  assert.ok(enView.forecast[0].rainProb.includes('Rain Chance'));
});

test('handles weather absent with district vs without district', () => {
  const hiddenView = getWeatherViewModel(undefined, false, TRANSLATIONS.hi);
  assert.equal(hiddenView.status, 'hidden');

  const unavailableHi = getWeatherViewModel(null, true, TRANSLATIONS.hi);
  assert.equal(unavailableHi.status, 'unavailable');
  assert.equal(
    unavailableHi.message,
    TRANSLATIONS.hi.weatherSummary.unavailableMsg
  );

  const unavailableEn = getWeatherViewModel(undefined, true, TRANSLATIONS.en);
  assert.equal(unavailableEn.status, 'unavailable');
  assert.equal(
    unavailableEn.message,
    TRANSLATIONS.en.weatherSummary.unavailableMsg
  );
});
