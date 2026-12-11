import test from 'node:test';
import assert from 'node:assert/strict';
import { GATSBY_CHARACTERS } from '../data/gatsbyCast';
import {
  filterCastMembers,
  getDisplayMemberName,
  getEnsembleStats,
  isEditorModeEnabled,
  mergeGroupPhotoState,
  mergeMemberOverride,
  mergePublishedGroupPhoto,
  mergePublishedOverrides,
  validateImageFile,
  type MemberOverridesMap,
} from './castLogic';

test('GATSBY_CHARACTERS defines exactly 9 ensemble slots with the 6 named group members', () => {
  assert.equal(GATSBY_CHARACTERS.length, 9);

  const byId = Object.fromEntries(GATSBY_CHARACTERS.map((c) => [c.id, c]));
  assert.equal(byId['tom-buchanan'].defaultMemberName, 'Jestoni');
  assert.equal(byId['jordan-baker'].defaultMemberName, 'Ariel');
  assert.equal(byId['myrtle-wilson'].defaultMemberName, 'Chadeng');
  assert.equal(byId['george-wilson'].defaultMemberName, 'Mark Jover');
  assert.equal(byId['meyer-wolfsheim'].defaultMemberName, 'Fajardo');
  assert.equal(byId['dan-cody'].defaultMemberName, 'Justine');
});

test('getEnsembleStats tracks uploaded portraits and assigned names accurately', () => {
  const emptyStats = getEnsembleStats(GATSBY_CHARACTERS, {});
  assert.equal(emptyStats.total, 9);
  assert.equal(emptyStats.uploadedCount, 0);
  assert.equal(emptyStats.assignedNamesCount, 6);
  assert.equal(emptyStats.completionPercent, 0);

  const overrides: MemberOverridesMap = {
    'tom-buchanan': { portraitDataUrl: 'data:image/png;base64,abc' },
    'jay-gatsby': { memberName: 'Carlo', portraitDataUrl: 'data:image/png;base64,def' },
    'daisy-buchanan': { memberName: 'Bea' },
  };

  const updatedStats = getEnsembleStats(GATSBY_CHARACTERS, overrides);
  assert.equal(updatedStats.uploadedCount, 2);
  assert.equal(updatedStats.assignedNamesCount, 8);
  assert.equal(updatedStats.completionPercent, 22);
});

test('filterCastMembers filters by sphere, uploaded status, and member/character search', () => {
  const overrides: MemberOverridesMap = {
    'jordan-baker': { portraitDataUrl: 'data:image/png;base64,xyz' },
    'jay-gatsby': { memberName: 'Carlo' },
  };

  assert.equal(filterCastMembers(GATSBY_CHARACTERS, overrides, 'All', '').length, 9);
  assert.equal(
    filterCastMembers(GATSBY_CHARACTERS, overrides, 'Valley of Ashes', '').length,
    2
  );
  assert.equal(
    filterCastMembers(GATSBY_CHARACTERS, overrides, 'Underworld & Past', '').length,
    2
  );

  const uploadedOnly = filterCastMembers(GATSBY_CHARACTERS, overrides, 'Uploaded', '');
  assert.equal(uploadedOnly.length, 1);
  assert.equal(uploadedOnly[0].id, 'jordan-baker');

  const searchMember = filterCastMembers(GATSBY_CHARACTERS, overrides, 'All', 'Mark Jover');
  assert.equal(searchMember.length, 1);
  assert.equal(searchMember[0].id, 'george-wilson');

  const searchRenamed = filterCastMembers(GATSBY_CHARACTERS, overrides, 'All', 'carlo');
  assert.equal(searchRenamed.length, 1);
  assert.equal(searchRenamed[0].id, 'jay-gatsby');
});

test('getDisplayMemberName respects trimmed overrides and falls back to default', () => {
  const tom = GATSBY_CHARACTERS[0];
  assert.equal(getDisplayMemberName(tom, {}), 'Jestoni');
  assert.equal(
    getDisplayMemberName(tom, { 'tom-buchanan': { memberName: '  Jestoni R.  ' } }),
    'Jestoni R.'
  );
  assert.equal(
    getDisplayMemberName(tom, { 'tom-buchanan': { memberName: '   ' } }),
    'Jestoni'
  );
});

test('validateImageFile accepts valid images and rejects invalid types or oversized files', () => {
  assert.equal(validateImageFile({ type: 'image/jpeg', size: 1024, name: 'photo.jpg' }).valid, true);
  assert.equal(validateImageFile({ type: '', size: 2048, name: 'portrait.webp' }).valid, true);
  assert.equal(validateImageFile({ type: 'application/pdf', size: 1024, name: 'doc.pdf' }).valid, false);
  assert.equal(validateImageFile({ type: 'image/png', size: 0, name: 'empty.png' }).valid, false);
  assert.equal(
    validateImageFile({ type: 'image/png', size: 20 * 1024 * 1024, name: 'huge.png' }).valid,
    false
  );
});

test('mergeMemberOverride preserves existing fields when updating a single attribute', () => {
  const initial = mergeMemberOverride(undefined, { memberName: 'Carlo' }, 100);
  const withPhoto = mergeMemberOverride(
    initial,
    { portraitDataUrl: 'data:image/png;base64,123', portraitFileName: 'carlo.png' },
    200
  );
  assert.equal(withPhoto.memberName, 'Carlo');
  assert.equal(withPhoto.portraitFileName, 'carlo.png');
  assert.equal(withPhoto.updatedAt, 200);
});

test('mergeGroupPhotoState preserves caption when updating group photo', () => {
  const withCaption = mergeGroupPhotoState(undefined, { caption: 'Gatsby Cast 2026' }, 100);
  const withImage = mergeGroupPhotoState(
    withCaption,
    { imageDataUrl: 'data:image/jpeg;base64,group', fileName: 'group.jpg' },
    200
  );
  assert.equal(withImage.caption, 'Gatsby Cast 2026');
  assert.equal(withImage.fileName, 'group.jpg');
  assert.equal(withImage.updatedAt, 200);
});

test('isEditorModeEnabled hides editor controls for normal viewers and enables only via edit/studio param or hash', () => {
  assert.equal(isEditorModeEnabled('', ''), false);
  assert.equal(isEditorModeEnabled('?view=1', ''), false);
  assert.equal(isEditorModeEnabled('?edit=0', ''), false);
  assert.equal(isEditorModeEnabled('?edit=1', ''), true);
  assert.equal(isEditorModeEnabled('?studio=true', ''), true);
  assert.equal(isEditorModeEnabled('', '#edit'), true);
  assert.equal(isEditorModeEnabled('', '#studio'), true);
});

test('mergePublishedOverrides and mergePublishedGroupPhoto layer local edits over published data', () => {
  const mergedGroup = mergePublishedGroupPhoto(
    { imageDataUrl: 'published-url', caption: 'Class Cast' },
    { caption: 'Updated Caption' }
  );
  assert.equal(mergedGroup.imageDataUrl, 'published-url');
  assert.equal(mergedGroup.caption, 'Updated Caption');

  const mergedOverrides = mergePublishedOverrides(
    { 'tom-buchanan': { portraitDataUrl: 'pub-tom', memberName: 'Jestoni' } },
    { 'jay-gatsby': { memberName: 'Carlo' } }
  );
  assert.equal(mergedOverrides['tom-buchanan'].portraitDataUrl, 'pub-tom');
  assert.equal(mergedOverrides['jay-gatsby'].memberName, 'Carlo');
});
