import type { GatsbyCharacter, SocialSphere } from '../data/gatsbyCast';

export type CastFilter = 'All' | SocialSphere | 'Uploaded';

export interface MemberOverride {
  memberName?: string;
  portraitDataUrl?: string;
  portraitFileName?: string;
  customNote?: string;
  updatedAt?: number;
}

export type MemberOverridesMap = Record<string, MemberOverride>;

export interface GroupPhotoState {
  imageDataUrl?: string;
  fileName?: string;
  caption?: string;
  updatedAt?: number;
}

export interface EnsembleStats {
  total: number;
  uploadedCount: number;
  assignedNamesCount: number;
  completionPercent: number;
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB raw upload limit

export function getDisplayMemberName(
  character: GatsbyCharacter,
  overrides: MemberOverridesMap
): string {
  const overrideName = overrides[character.id]?.memberName?.trim();
  if (overrideName) {
    return overrideName;
  }
  return character.defaultMemberName;
}

export function isMemberNameAssigned(
  character: GatsbyCharacter,
  overrides: MemberOverridesMap
): boolean {
  const overrideName = overrides[character.id]?.memberName?.trim();
  if (overrideName) {
    return true;
  }
  return character.isMemberAssignedByDefault;
}

export function getEnsembleStats(
  characters: GatsbyCharacter[],
  overrides: MemberOverridesMap
): EnsembleStats {
  const total = characters.length;
  let uploadedCount = 0;
  let assignedNamesCount = 0;

  for (const char of characters) {
    const override = overrides[char.id];
    if (override?.portraitDataUrl) {
      uploadedCount += 1;
    }
    if (isMemberNameAssigned(char, overrides)) {
      assignedNamesCount += 1;
    }
  }

  const completionPercent = total > 0 ? Math.round((uploadedCount / total) * 100) : 0;

  return {
    total,
    uploadedCount,
    assignedNamesCount,
    completionPercent,
  };
}

export function filterCastMembers(
  characters: GatsbyCharacter[],
  overrides: MemberOverridesMap,
  filter: CastFilter,
  searchQuery: string
): GatsbyCharacter[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return characters.filter((char) => {
    const override = overrides[char.id];
    const hasUpload = Boolean(override?.portraitDataUrl);

    if (filter === 'Uploaded' && !hasUpload) {
      return false;
    }
    if (
      filter !== 'All' &&
      filter !== 'Uploaded' &&
      char.sphere !== filter
    ) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const memberName = getDisplayMemberName(char, overrides).toLowerCase();
    const haystack = [
      char.characterName,
      memberName,
      char.settingLabel,
      char.socialClass,
      char.summary,
      override?.customNote ?? '',
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function validateImageFile(file: {
  type: string;
  size: number;
  name?: string;
}): FileValidationResult {
  const isImageMime = file.type.startsWith('image/');
  const hasImageExt = Boolean(
    file.name && /\.(png|jpe?g|webp|gif|avif|bmp)$/i.test(file.name)
  );

  if (!isImageMime && !hasImageExt) {
    return {
      valid: false,
      error: 'Please select a valid image file (JPG, PNG, WebP, or GIF).',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected file appears to be empty.',
    };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: 'Image must be 15 MB or smaller.',
    };
  }

  return { valid: true };
}

export function mergeMemberOverride(
  existing: MemberOverride | undefined,
  patch: Partial<MemberOverride>,
  timestamp = Date.now()
): MemberOverride {
  return {
    ...(existing ?? {}),
    ...patch,
    updatedAt: timestamp,
  };
}

export function mergeGroupPhotoState(
  existing: GroupPhotoState | undefined,
  patch: Partial<GroupPhotoState>,
  timestamp = Date.now()
): GroupPhotoState {
  return {
    ...(existing ?? {}),
    ...patch,
    updatedAt: timestamp,
  };
}

export interface PublishedCastPayload {
  groupPhoto?: GroupPhotoState;
  overrides?: MemberOverridesMap;
}

export function isEditorModeEnabled(search: string, hash = ''): boolean {
  const params = new URLSearchParams(search.startsWith('?') ? search : search ? `?${search}` : '');
  const editParam = params.get('edit')?.toLowerCase();
  const studioParam = params.get('studio')?.toLowerCase();
  if (editParam === '1' || editParam === 'true' || studioParam === '1' || studioParam === 'true') {
    return true;
  }
  const normalizedHash = hash.trim().toLowerCase();
  return normalizedHash === '#edit' || normalizedHash === '#studio';
}

export function mergePublishedGroupPhoto(
  published: GroupPhotoState | undefined,
  local: GroupPhotoState | undefined
): GroupPhotoState {
  const base = published ?? {};
  const overlay = local ?? {};
  return {
    ...base,
    ...overlay,
  };
}

export function mergePublishedOverrides(
  published: MemberOverridesMap | undefined,
  local: MemberOverridesMap | undefined
): MemberOverridesMap {
  const result: MemberOverridesMap = {};
  const keys = new Set([
    ...Object.keys(published ?? {}),
    ...Object.keys(local ?? {}),
  ]);

  for (const key of keys) {
    result[key] = {
      ...(published?.[key] ?? {}),
      ...(local?.[key] ?? {}),
    };
  }

  return result;
}

