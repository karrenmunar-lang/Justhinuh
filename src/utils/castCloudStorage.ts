import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  GroupPhotoState,
  MemberOverride,
  MemberOverridesMap,
} from './castLogic';

const SITE_CONTENT_COLLECTION = 'site_content';
const GROUP_PHOTO_DOC_ID = 'group_photo';
const CAST_MEMBERS_COLLECTION = 'cast_members';

function timestampToMillis(value: unknown): number | undefined {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object' && 'toMillis' in value) {
    const ts = value as Timestamp;
    return ts.toMillis();
  }
  return undefined;
}

export async function loadCloudGroupPhoto(): Promise<GroupPhotoState> {
  const docPath = `${SITE_CONTENT_COLLECTION}/${GROUP_PHOTO_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SITE_CONTENT_COLLECTION, GROUP_PHOTO_DOC_ID));
    if (!snap.exists()) return {};
    const data = snap.data();
    return {
      imageDataUrl: typeof data.imageDataUrl === 'string' && data.imageDataUrl ? data.imageDataUrl : undefined,
      fileName: typeof data.fileName === 'string' && data.fileName ? data.fileName : undefined,
      caption: typeof data.caption === 'string' && data.caption ? data.caption : undefined,
      updatedAt: timestampToMillis(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function loadCloudCastOverrides(): Promise<MemberOverridesMap> {
  try {
    const q = query(
      collection(db, CAST_MEMBERS_COLLECTION),
      where('isPublic', '==', true),
      limit(20)
    );
    const snapshot = await getDocs(q);
    const result: MemberOverridesMap = {};
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      result[docSnap.id] = {
        memberName:
          typeof data.memberName === 'string' && data.memberName ? data.memberName : undefined,
        portraitDataUrl:
          typeof data.portraitDataUrl === 'string' && data.portraitDataUrl
            ? data.portraitDataUrl
            : undefined,
        portraitFileName:
          typeof data.portraitFileName === 'string' && data.portraitFileName
            ? data.portraitFileName
            : undefined,
        customNote:
          typeof data.customNote === 'string' && data.customNote ? data.customNote : undefined,
        updatedAt: timestampToMillis(data.updatedAt),
      };
    });
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, CAST_MEMBERS_COLLECTION);
  }
}

export async function saveCloudGroupPhoto(
  uid: string,
  groupPhoto: GroupPhotoState
): Promise<void> {
  const docPath = `${SITE_CONTENT_COLLECTION}/${GROUP_PHOTO_DOC_ID}`;
  const docRef = doc(db, SITE_CONTENT_COLLECTION, GROUP_PHOTO_DOC_ID);

  const imageDataUrl = (groupPhoto.imageDataUrl ?? '').slice(0, 600000);
  const fileName = (groupPhoto.fileName ?? '').slice(0, 200);
  const caption = (groupPhoto.caption ?? '').slice(0, 300);

  if (!imageDataUrl && !caption) {
    try {
      await deleteDoc(docRef);
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }

  try {
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      await setDoc(docRef, {
        imageDataUrl,
        fileName,
        caption,
        isPublic: true,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        imageDataUrl,
        fileName,
        caption,
        isPublic: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function saveCloudCastMember(
  uid: string,
  characterId: string,
  override: MemberOverride | undefined
): Promise<void> {
  const docPath = `${CAST_MEMBERS_COLLECTION}/${characterId}`;
  const docRef = doc(db, CAST_MEMBERS_COLLECTION, characterId);

  const memberName = (override?.memberName ?? '').slice(0, 120);
  const portraitDataUrl = (override?.portraitDataUrl ?? '').slice(0, 500000);
  const portraitFileName = (override?.portraitFileName ?? '').slice(0, 200);
  const customNote = (override?.customNote ?? '').slice(0, 400);

  if (!memberName && !portraitDataUrl && !customNote) {
    try {
      await deleteDoc(docRef);
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }

  try {
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      await setDoc(docRef, {
        characterId,
        memberName,
        portraitDataUrl,
        portraitFileName,
        customNote,
        isPublic: true,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        memberName,
        portraitDataUrl,
        portraitFileName,
        customNote,
        isPublic: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function clearCloudCastMembers(characterIds: string[]): Promise<void> {
  for (const characterId of characterIds) {
    const docPath = `${CAST_MEMBERS_COLLECTION}/${characterId}`;
    try {
      await deleteDoc(doc(db, CAST_MEMBERS_COLLECTION, characterId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }
}
