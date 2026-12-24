import test from 'node:test';
import assert from 'node:assert/strict';
import { CERTIFICATES, formatResumePlainText, RESUME_PROFILE } from './resume';

test('RESUME_PROFILE and CERTIFICATES keep personal email private and never reference the CV image', () => {
  const serialized = JSON.stringify({ RESUME_PROFILE, CERTIFICATES });
  assert.equal(serialized.includes('@'), false);
  assert.equal(serialized.includes('RESUME_59524fea'), false);
});

test('RESUME_PROFILE captures all CV sections in text form', () => {
  assert.equal(RESUME_PROFILE.fullName, 'Sudip Pangali');
  assert.deepEqual(RESUME_PROFILE.creativeFields, [
    'Typography & Layout',
    'Thumbnail Design',
    'Social Media Post Design',
  ]);
  assert.equal(RESUME_PROFILE.experience.length, 2);
  assert.equal(RESUME_PROFILE.software.length, 7);
  assert.equal(RESUME_PROFILE.education.length, 3);
  assert.equal(RESUME_PROFILE.clients.length, 4);
});

test('CERTIFICATES contains all 4 uploaded certificates with valid local paths and IDs', () => {
  assert.equal(CERTIFICATES.length, 4);
  for (const cert of CERTIFICATES) {
    assert.ok(cert.title.length > 0);
    assert.ok(cert.issuer.length > 0);
    assert.ok(cert.issuedDate.length > 0);
    assert.match(cert.imageSrc, /assets\/aistudio\//);
  }
  const networking = CERTIFICATES.find((c) => c.id === 'cisco-networking-basics');
  const cyber = CERTIFICATES.find((c) => c.id === 'cisco-intro-cybersecurity');
  assert.equal(networking?.credentialId, 'e9801b42-0d8a-46d1-838e-2e659440b632');
  assert.equal(cyber?.credentialId, 'ce9e0736-2285-42fc-860a-6a9854847e25');
});

test('formatResumePlainText exports every CV and certificate section cleanly without email leakage', () => {
  const text = formatResumePlainText();
  assert.equal(text.includes('@'), false);
  for (const heading of [
    'INTRODUCTION',
    'CREATIVE FIELDS',
    'EXPERIENCE',
    'SOFTWARE & TOOLS',
    'EDUCATION',
    'CLIENTS',
    'CERTIFICATES',
    'CONTACT',
  ]) {
    assert.ok(text.includes(heading), `Expected heading ${heading}`);
  }
  assert.ok(text.includes('Gurung Eating Channel'));
  assert.ok(text.includes('New Shiv Shankar Trades'));
  assert.ok(text.includes('Ambition College'));
  assert.ok(text.includes('Linux Unhatched'));
  assert.ok(text.includes('DBMS Course'));
});
