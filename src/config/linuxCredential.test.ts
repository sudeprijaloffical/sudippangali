import test from 'node:test';
import assert from 'node:assert/strict';
import { LINUX_UNHATCHED_META, LINUX_UNHATCHED_SKILLS } from './linuxCredential';

test('LINUX_UNHATCHED_META preserves exact certificate details and valid crop bounds', () => {
  assert.equal(LINUX_UNHATCHED_META.recipient, 'Sudip Pangali');
  assert.equal(LINUX_UNHATCHED_META.title, 'Statement of Achievement');
  assert.equal(LINUX_UNHATCHED_META.courseName, 'Linux Unhatched');
  assert.equal(LINUX_UNHATCHED_META.issuedDate, 'Oct 12, 2026');
  assert.equal(LINUX_UNHATCHED_META.signerName, 'Lynn Bloomer');
  assert.match(LINUX_UNHATCHED_META.imageSrc, /assets\/aistudio\/image_00004cc5\.png$/);

  for (const [name, box] of Object.entries(LINUX_UNHATCHED_META.crops)) {
    assert.ok(box.boxX >= 0 && box.boxY >= 0, `${name} origin must be non-negative`);
    assert.ok(
      box.boxX + box.boxWidth <= LINUX_UNHATCHED_META.sheetWidth,
      `${name} exceeds sheet width`,
    );
    assert.ok(
      box.boxY + box.boxHeight <= LINUX_UNHATCHED_META.sheetHeight,
      `${name} exceeds sheet height`,
    );
  }
});

test('LINUX_UNHATCHED_SKILLS includes all 9 competency statements with command previews', () => {
  assert.equal(LINUX_UNHATCHED_SKILLS.length, 9);
  const ids = new Set<string>();
  for (const skill of LINUX_UNHATCHED_SKILLS) {
    assert.equal(ids.has(skill.id), false, `Duplicate skill id: ${skill.id}`);
    ids.add(skill.id);
    assert.ok(skill.statement.length > 15);
    assert.ok(skill.command.length > 1);
    assert.ok(skill.sampleOutput.length > 1);
    assert.ok(skill.explanation.length > 15);
  }
  assert.ok(
    LINUX_UNHATCHED_SKILLS.some((s) => s.statement.includes('Linux command line')),
  );
  assert.ok(
    LINUX_UNHATCHED_SKILLS.some((s) => s.statement.includes('file permissions and ownership')),
  );
});
