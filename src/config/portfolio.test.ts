import test from 'node:test';
import assert from 'node:assert/strict';
import { formatContactActionLabel, PORTFOLIO_CONTACT_UI } from './portfolio';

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
