import test from 'node:test';
import assert from 'node:assert/strict';

import { TRANSLATIONS } from './translations.js';

test('Hindi and English translations include all Module 5 UX keys', () => {
  for (const lang of ['hi', 'en']) {
    const t = TRANSLATIONS[lang];
    assert.ok(t.voiceSectionLabel?.trim(), `${lang}.voiceSectionLabel missing`);
    assert.ok(t.savedHistoryTitle?.trim(), `${lang}.savedHistoryTitle missing`);
    assert.ok(t.historyEmptyMsg?.trim(), `${lang}.historyEmptyMsg missing`);
    assert.ok(
      t.savedHistoryEmptyMsg?.trim(),
      `${lang}.savedHistoryEmptyMsg missing`
    );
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
    assert.ok(
      t.assistantEmpty?.badge?.trim() &&
        t.assistantEmpty?.title?.trim() &&
        t.assistantEmpty?.subtitle?.trim() &&
        Array.isArray(t.assistantEmpty?.points) &&
        t.assistantEmpty.points.length > 0,
      `${lang}.assistantEmpty keys missing`
    );
    assert.notEqual(
      t.historyTitle,
      t.savedHistoryTitle,
      `${lang} savedHistoryTitle should differ from session historyTitle`
    );
  }
});

test('Hindi and English translations include complete website content', () => {
  for (const lang of ['hi', 'en']) {
    const w = TRANSLATIONS[lang]?.website;
    assert.ok(w, `${lang}.website missing`);

    for (const key of [
      'brandTitle',
      'edition',
      'home',
      'features',
      'howItWorks',
      'about',
      'faq',
      'tryAssistant',
      'backToWebsite',
    ]) {
      assert.ok(w.nav?.[key]?.trim(), `${lang}.website.nav.${key} missing`);
    }

    for (const key of [
      'eyebrow',
      'title',
      'subtitle',
      'primaryCta',
      'secondaryCta',
      'previewLabel',
      'previewCategory',
      'previewSummary',
      'previewWeather',
    ]) {
      assert.ok(w.hero?.[key]?.trim(), `${lang}.website.hero.${key} missing`);
    }
    assert.equal(
      w.hero?.trustItems?.length,
      3,
      `${lang}.website.hero.trustItems should have 3 items`
    );

    assert.ok(
      w.problemSolution?.eyebrow?.trim() &&
        w.problemSolution?.title?.trim() &&
        w.problemSolution?.problemTitle?.trim() &&
        w.problemSolution?.solutionTitle?.trim(),
      `${lang}.website.problemSolution headings missing`
    );
    assert.equal(
      w.problemSolution?.problemPoints?.length,
      3,
      `${lang}.website.problemSolution.problemPoints should have 3 items`
    );
    assert.equal(
      w.problemSolution?.solutionPoints?.length,
      3,
      `${lang}.website.problemSolution.solutionPoints should have 3 items`
    );

    assert.ok(
      w.features?.eyebrow?.trim() &&
        w.features?.title?.trim() &&
        w.features?.subtitle?.trim(),
      `${lang}.website.features headings missing`
    );
    assert.equal(
      w.features?.items?.length,
      6,
      `${lang}.website.features.items should have 6 implemented features`
    );
    for (const item of w.features.items) {
      assert.ok(
        item.id?.trim() &&
          item.icon?.trim() &&
          item.title?.trim() &&
          item.description?.trim(),
        `${lang}.website.features item incomplete`
      );
    }

    assert.ok(
      w.howItWorks?.eyebrow?.trim() &&
        w.howItWorks?.title?.trim() &&
        w.howItWorks?.subtitle?.trim(),
      `${lang}.website.howItWorks headings missing`
    );
    assert.equal(
      w.howItWorks?.steps?.length,
      4,
      `${lang}.website.howItWorks.steps should have 4 architecture steps`
    );
    for (const s of w.howItWorks.steps) {
      assert.ok(
        s.step?.trim() && s.title?.trim() && s.description?.trim(),
        `${lang}.website.howItWorks step incomplete`
      );
    }

    for (const key of [
      'eyebrow',
      'title',
      'subtitle',
      'browserNote',
    ]) {
      assert.ok(
        w.assistantCta?.[key]?.trim(),
        `${lang}.website.assistantCta.${key} missing`
      );
    }

    for (const key of [
      'eyebrow',
      'title',
      'description',
      'hackathonBadge',
      'privacyTitle',
      'privacyText',
      'safetyTitle',
      'safetyText',
    ]) {
      assert.ok(w.about?.[key]?.trim(), `${lang}.website.about.${key} missing`);
    }

    assert.ok(
      w.faq?.eyebrow?.trim() && w.faq?.title?.trim(),
      `${lang}.website.faq headings missing`
    );
    assert.equal(
      w.faq?.items?.length,
      6,
      `${lang}.website.faq.items should have 6 FAQ items`
    );
    for (const item of w.faq.items) {
      assert.ok(
        item.id?.trim() && item.question?.trim() && item.answer?.trim(),
        `${lang}.website.faq item incomplete`
      );
    }

    assert.ok(
      w.helpContact?.eyebrow?.trim() &&
        w.helpContact?.title?.trim() &&
        w.helpContact?.subtitle?.trim() &&
        w.helpContact?.fieldCard?.title?.trim() &&
        w.helpContact?.fieldCard?.description?.trim() &&
        w.helpContact?.assistantCard?.title?.trim() &&
        w.helpContact?.assistantCard?.description?.trim() &&
        w.helpContact?.assistantCard?.ctaLabel?.trim(),
      `${lang}.website.helpContact keys missing`
    );

    for (const key of [
      'tagline',
      'linksTitle',
      'safetyNote',
      'privacyNote',
      'edition',
      'copyright',
    ]) {
      assert.ok(
        w.footer?.[key]?.trim(),
        `${lang}.website.footer.${key} missing`
      );
    }
  }
});
