import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatContactActionLabel,
  HERO_IDLE_PORTRAIT_SRC,
  HERO_LANDING_COPY,
  HERO_NAV_ITEMS,
  PORTFOLIO_CONTACT_UI,
  PORTFOLIO_SOCIAL_LINKS,
  PORTFOLIO_TOPICS,
  publicAssetUrl,
  SUDX_LOGO_SRC,
} from './portfolio';

test('PORTFOLIO_CONTACT_UI keeps destination email address private', () => {
  const serialized = JSON.stringify(PORTFOLIO_CONTACT_UI);
  assert.equal(serialized.includes('@'), false);
  assert.equal(formatContactActionLabel(PORTFOLIO_CONTACT_UI), 'Contact via Email');
});

test('formatContactActionLabel falls back safely if pill label is empty', () => {
  assert.equal(
    formatContactActionLabel({
      ...PORTFOLIO_CONTACT_UI,
      pillLabel: '   ',
    }),
    'Contact via Email',
  );
});

test('publicAssetUrl resolves safely for root, relative, and GitHub Pages subpath bases', () => {
  assert.equal(publicAssetUrl('/assets/aistudio/hero.webm', '/'), '/assets/aistudio/hero.webm');
  assert.equal(publicAssetUrl('assets/aistudio/hero.webm', './'), './assets/aistudio/hero.webm');
  assert.equal(
    publicAssetUrl('/assets/aistudio/hero.webm', '/sudippangalio/'),
    '/sudippangalio/assets/aistudio/hero.webm',
  );
});

test('PORTFOLIO_SOCIAL_LINKS defines clean GitHub and LinkedIn HTTPS URLs', () => {
  const github = PORTFOLIO_SOCIAL_LINKS.find((item) => item.id === 'github');
  const linkedin = PORTFOLIO_SOCIAL_LINKS.find((item) => item.id === 'linkedin');
  assert.equal(github?.url, 'https://github.com/sudeprijaloffical');
  assert.equal(linkedin?.url, 'https://www.linkedin.com/in/sudip-pangali-b472223a4/');
  assert.equal(linkedin?.url.includes('lipi='), false);
});

test('HERO_NAV_ITEMS and HERO_LANDING_COPY match landing contract without Watch Intro', () => {
  assert.deepEqual(
    HERO_NAV_ITEMS.map((item) => item.label),
    ['Home', 'About', 'Projects', 'Skills', 'Contact'],
  );
  const serialized = JSON.stringify(HERO_LANDING_COPY);
  assert.equal(serialized.includes('@'), false);
  assert.equal(serialized.toLowerCase().includes('watch intro'), false);
  assert.equal(HERO_LANDING_COPY.primaryCta, 'Explore My Work');
  assert.match(SUDX_LOGO_SRC, /b962d7f9-9033-4443-8a72-c1cd26cc317f_633c8d5c\.png$/);
  assert.match(HERO_IDLE_PORTRAIT_SRC, /71d2325c-fed4-4b3e-bd2d-9fb3880c992f_57ce4fea\.png$/);
});

test('PORTFOLIO_TOPICS defines three numbered entries each for about, work, and cybersecurity with lab badges', () => {
  assert.equal(PORTFOLIO_TOPICS.about.items.length, 3);
  assert.equal(PORTFOLIO_TOPICS.work.items.length, 3);
  assert.equal(PORTFOLIO_TOPICS.cybersecurity.items.length, 3);
  for (const item of PORTFOLIO_TOPICS.cybersecurity.items) {
    assert.ok(Array.isArray(item.badges) && item.badges.length >= 2);
  }
  assert.equal(JSON.stringify(PORTFOLIO_TOPICS).includes('@'), false);
});
