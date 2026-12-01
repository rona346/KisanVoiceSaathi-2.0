import test from 'node:test';
import assert from 'node:assert/strict';

import { TRANSLATIONS } from './translations.js';

test('Hindi and English translations include all Module 5 UX keys', () => {
  for (const lang of ['hi', 'en']) {
    const t = TRANSLATIONS[lang];
    assert.ok(t.voiceSectionLabel?.trim(), `${lang}.voiceSectionLabel missing`);
    assert.ok(t.savedHistoryTitle?.trim(), `${lang}.savedHistoryTitle missing`);
    assert.ok(t.retryBtn?.trim(), `${lang}.retryBtn missing`);
    assert.ok(
      t.transcriptSubmitHint?.trim(),
      `${lang}.transcriptSubmitHint missing`
    );
    assert.ok(
      t.advisoryTimeoutError?.trim(),
      `${lang}.advisoryTimeoutError missing`
    );
    assert.ok(
      t.farmerMemory?.clearedMsg?.trim(),
      `${lang}.farmerMemory.clearedMsg missing`
    );
    assert.notEqual(
      t.historyTitle,
      t.savedHistoryTitle,
      `${lang} savedHistoryTitle should differ from session historyTitle`
    );
  }
});
