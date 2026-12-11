import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules enforces global default deny and rules_version 2', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2'/);
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});

test('firestore.rules enforces verified owner admin checks and path ID validation', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /karrenmunar@gmail\.com/);
  assert.match(rulesContent, /isValidId\(/);
  assert.match(rulesContent, /isValidGroupPhotoRecord\(incoming\(\)\)/);
  assert.match(rulesContent, /isValidCastMemberRecord\(incoming\(\), characterId\)/);
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly\(/);
  assert.match(rulesContent, /existing\(\)\.isPublic == true/);
});
