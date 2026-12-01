import test from 'node:test';
import assert from 'node:assert/strict';

import { TRANSLATIONS } from '../data/translations.js';
import {
  ADVISORY_REQUEST_TIMEOUT_MS,
  fetchAdvisory,
} from './advisoryApi.js';
import { getWeatherViewModel } from '../utils/weatherFormat.js';

test('ADVISORY_REQUEST_TIMEOUT_MS is 35 seconds and AbortController aborts hung requests', async () => {
  assert.equal(ADVISORY_REQUEST_TIMEOUT_MS, 35000);
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (_url, options) =>
    new Promise((_resolve, reject) => {
      assert.ok(options.signal instanceof AbortSignal);
      options.signal.addEventListener('abort', () => {
        const abortErr = new Error('The operation was aborted');
        abortErr.name = 'AbortError';
        reject(abortErr);
      });
    });

  try {
    await assert.rejects(
      () =>
        fetchAdvisory({
          question: 'Test timeout',
          language: 'hi',
          timeoutMs: 20,
        }),
      (err) => err.code === 'REQUEST_TIMEOUT'
    );
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.ok(TRANSLATIONS.hi.advisoryTimeoutError.length > 0);
  assert.ok(TRANSLATIONS.en.advisoryTimeoutError.length > 0);
});

test('fetchAdvisory succeeds normally and passes AbortSignal', async () => {
  const originalFetch = globalThis.fetch;
  let receivedSignal = null;

  globalThis.fetch = async (_url, options) => {
    receivedSignal = options.signal;
    return {
      ok: true,
      json: async () => ({
        question: 'Q',
        language: 'en',
        category: 'general',
        title: 'Title',
        summary: 'Summary',
        steps: ['Step 1'],
        is_demo_data: false,
        disclaimer: 'AI',
      }),
    };
  };

  try {
    const res = await fetchAdvisory({ question: 'Q', language: 'en' });
    assert.ok(receivedSignal instanceof AbortSignal);
    assert.equal(res.title, 'Title');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('older advisory without weather_requested stays hidden even if district is later edited', () => {
  // Advisory was requested when consent was OFF / district was empty (weatherRequested = false)
  // Later user edits district in FarmerContextCard, but advisory's weatherRequested remains false.
  const view = getWeatherViewModel(undefined, false, TRANSLATIONS.en);
  assert.equal(view.status, 'hidden');
});
