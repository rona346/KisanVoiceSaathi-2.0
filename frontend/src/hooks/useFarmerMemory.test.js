import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FARMER_MEMORY_STORAGE_KEY,
  MAX_RECENT_TURNS,
  buildFarmerContextPayload,
  buildRecentHistoryPayload,
  clearMemoryFromStorage,
  readMemoryFromStorage,
  writeMemoryToStorage,
} from './useFarmerMemory.js';
import { fetchActionWindow, fetchAdvisory } from '../services/advisoryApi.js';

function createMockStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    size: () => store.size,
  };
}

test('consent defaults to OFF and refuses persistence when OFF', () => {
  const storage = createMockStorage();
  const initial = readMemoryFromStorage(storage);
  assert.equal(initial.consent, false);
  assert.deepEqual(initial.history, []);
  assert.equal(initial.profile.district, '');

  const wrote = writeMemoryToStorage(storage, {
    consent: false,
    profile: { district: 'Udaipur', cropsText: 'Wheat', soil_type: '', irrigation_type: '' },
    history: [{ question: 'q1', advisory: { category: 'general', summary: 's1' } }],
  });
  assert.equal(wrote, false);
  assert.equal(storage.size(), 0);
});

test('consent ON persists profile and max 3 turns across reload, and deletion clears all', () => {
  const storage = createMockStorage();
  const history = [1, 2, 3, 4].map((n) => ({
    id: n,
    question: `question ${n}`,
    advisory: { category: 'irrigation', summary: `summary ${n}` },
    language: 'en',
  }));

  const wrote = writeMemoryToStorage(storage, {
    consent: true,
    profile: {
      district: 'Udaipur',
      cropsText: 'Wheat, Tomato',
      soil_type: 'black',
      irrigation_type: 'drip',
    },
    history,
  });
  assert.equal(wrote, true);
  assert.ok(storage.getItem(FARMER_MEMORY_STORAGE_KEY));

  // Simulate page reload
  const reloaded = readMemoryFromStorage(storage);
  assert.equal(reloaded.consent, true);
  assert.equal(reloaded.profile.district, 'Udaipur');
  assert.equal(reloaded.profile.cropsText, 'Wheat, Tomato');
  assert.equal(reloaded.history.length, MAX_RECENT_TURNS);
  assert.equal(reloaded.history[0].question, 'question 1');

  // Simulate Clear Saved Data / Revoke Consent
  clearMemoryFromStorage(storage);
  assert.equal(storage.getItem(FARMER_MEMORY_STORAGE_KEY), null);
  const afterDelete = readMemoryFromStorage(storage);
  assert.equal(afterDelete.consent, false);
  assert.equal(afterDelete.profile.district, '');
  assert.deepEqual(afterDelete.history, []);
});

test('payload builders bound profile crops and history turns', () => {
  const ctx = buildFarmerContextPayload({
    district: '  Jaipur  ',
    cropsText: 'Wheat, Tomato, Mustard, Maize, Gram, ExtraCrop',
    soil_type: 'loamy',
    irrigation_type: 'canal',
  });
  assert.deepEqual(ctx, {
    district: 'Jaipur',
    crops: ['Wheat', 'Tomato', 'Mustard', 'Maize', 'Gram'],
    soil_type: 'loamy',
    irrigation_type: 'canal',
  });

  const turns = buildRecentHistoryPayload(
    [1, 2, 3, 4].map((n) => ({
      question: `Q${n}`,
      advisory: { category: 'crop_health', summary: `S${n}` },
    }))
  );
  assert.equal(turns.length, 3);
  assert.deepEqual(turns[0], {
    question: 'Q1',
    category: 'crop_health',
    summary: 'S1',
  });
});

test('fetchAdvisory omits context when consent OFF and sends when provided', async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, options) => {
    calls.push(JSON.parse(options.body));
    return {
      ok: true,
      json: async () => ({ category: 'general', title: 'T', summary: 'S', steps: ['A'] }),
    };
  };

  try {
    await fetchAdvisory({ question: 'Test Q', language: 'en' });
    assert.deepEqual(calls[0], { question: 'Test Q', language: 'en' });

    await fetchAdvisory({
      question: 'Test Q2',
      language: 'hi',
      farmer_context: { district: 'Udaipur', crops: ['Wheat'] },
      recent_history: [{ question: 'Q1', category: 'general', summary: 'S1' }],
    });
    assert.deepEqual(calls[1], {
      question: 'Test Q2',
      language: 'hi',
      farmer_context: { district: 'Udaipur', crops: ['Wheat'] },
      recent_history: [{ question: 'Q1', category: 'general', summary: 'S1' }],
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('action-window request uses the same consent-gated validated farmer context', async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, options) => {
    calls.push(JSON.parse(options.body));
    return { ok: true, json: async () => ({ decision: 'wait' }) };
  };

  try {
    await fetchActionWindow({ action: 'sowing', language: 'en' });
    assert.deepEqual(calls[0], { action: 'sowing', language: 'en' });

    const farmer_context = buildFarmerContextPayload({
      district: '  Udaipur  ',
      cropsText: 'Wheat, Tomato',
      soil_type: 'loamy',
      irrigation_type: 'drip',
    });
    await fetchActionWindow({ action: 'sowing', language: 'hi', farmer_context });
    assert.deepEqual(calls[1], {
      action: 'sowing',
      language: 'hi',
      farmer_context: {
        district: 'Udaipur',
        crops: ['Wheat', 'Tomato'],
        soil_type: 'loamy',
        irrigation_type: 'drip',
      },
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
