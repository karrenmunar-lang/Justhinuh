import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BatchUploadModal } from './components/BatchUploadModal';
import { Footer } from './components/Footer';
import { GroupPhotoSection } from './components/GroupPhotoSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LiteraryAnalysisSection } from './components/LiteraryAnalysisSection';
import { PlainCharacterList } from './components/PlainCharacterList';
import { SymbolismSection } from './components/SymbolismSection';
import { GATSBY_CHARACTERS } from './data/gatsbyCast';
import { auth, googleProvider, OWNER_EMAIL } from './firebase';
import {
  clearCloudCastMembers,
  loadCloudCastOverrides,
  loadCloudGroupPhoto,
  saveCloudCastMember,
  saveCloudGroupPhoto,
} from './utils/castCloudStorage';
import {
  filterCastMembers,
  getEnsembleStats,
  isEditorModeEnabled,
  mergeGroupPhotoState,
  mergeMemberOverride,
  mergePublishedGroupPhoto,
  mergePublishedOverrides,
  validateImageFile,
  type CastFilter,
  type GroupPhotoState,
  type MemberOverridesMap,
  type PublishedCastPayload,
} from './utils/castLogic';
import {
  clearCastOverrides,
  clearGroupPhoto,
  loadCastOverrides,
  loadGroupPhoto,
  loadPublishedCast,
  processImageFileToDataUrl,
  saveCastOverrides,
  saveGroupPhoto,
} from './utils/castStorage';

function readEditorModeFromLocation(): boolean {
  if (typeof window === 'undefined') return false;
  return isEditorModeEnabled(window.location.search, window.location.hash);
}

export default function App() {
  const [isEditMode, setIsEditMode] = useState<boolean>(readEditorModeFromLocation);
  const [overrides, setOverrides] = useState<MemberOverridesMap>({});
  const [groupPhoto, setGroupPhoto] = useState<GroupPhotoState>({});
  const [storageReady, setStorageReady] = useState(false);
  const [activeFilter, setActiveFilter] = useState<CastFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [batchModalOpen, setBatchModalOpen] = useState(false);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [cloudMessage, setCloudMessage] = useState<string | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [hasCloudGroup, setHasCloudGroup] = useState(false);
  const [cloudMemberIds, setCloudMemberIds] = useState<string[]>([]);

  const shouldPersistOverridesRef = useRef(false);
  const shouldPersistGroupRef = useRef(false);
  const hasAutoSyncedRef = useRef(false);

  const isOwnerSignedIn = Boolean(
    authUser &&
      authUser.emailVerified &&
      authUser.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    function syncMode() {
      const next = readEditorModeFromLocation();
      setIsEditMode(next);
      if (!next) {
        setBatchModalOpen(false);
      }
    }
    window.addEventListener('popstate', syncMode);
    window.addEventListener('hashchange', syncMode);
    return () => {
      window.removeEventListener('popstate', syncMode);
      window.removeEventListener('hashchange', syncMode);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      loadPublishedCast(),
      loadCloudCastOverrides().catch(() => ({} as MemberOverridesMap)),
      loadCloudGroupPhoto().catch(() => ({} as GroupPhotoState)),
      loadCastOverrides(),
      loadGroupPhoto(),
    ]).then(([publishedCast, cloudOverrides, cloudGroup, localOverrides, localGroup]) => {
      if (cancelled) return;

      const cloudKeys = Object.keys(cloudOverrides);
      setCloudMemberIds(cloudKeys);
      setHasCloudGroup(Boolean(cloudGroup.imageDataUrl || cloudGroup.caption));

      const baseOverrides = mergePublishedOverrides(publishedCast.overrides, cloudOverrides);
      const baseGroup = mergePublishedGroupPhoto(publishedCast.groupPhoto, cloudGroup);

      setOverrides(mergePublishedOverrides(baseOverrides, localOverrides));
      setGroupPhoto(mergePublishedGroupPhoto(baseGroup, localGroup));
      setStorageReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!storageReady || !shouldPersistOverridesRef.current) return;
    void saveCastOverrides(overrides);
  }, [overrides, storageReady]);

  useEffect(() => {
    if (!storageReady || !shouldPersistGroupRef.current) return;
    void saveGroupPhoto(groupPhoto);
  }, [groupPhoto, storageReady]);

  const syncAllToCloud = useCallback(
    async (uid: string, targetGroup: GroupPhotoState, targetOverrides: MemberOverridesMap) => {
      setIsSyncingCloud(true);
      setCloudError(null);
      setCloudMessage(null);
      try {
        if (targetGroup.imageDataUrl || targetGroup.caption) {
          await saveCloudGroupPhoto(uid, targetGroup);
          setHasCloudGroup(true);
        }
        const entries = Object.entries(targetOverrides);
        for (const [characterId, override] of entries) {
          if (override.portraitDataUrl || override.memberName || override.customNote) {
            await saveCloudCastMember(uid, characterId, override);
          }
        }
        setCloudMemberIds(entries.map(([id]) => id));
        setCloudMessage('All photos and names are synced to the live website.');
      } catch (err) {
        setCloudError(
          err instanceof Error
            ? 'Unable to sync photos to the cloud. Please verify your owner login and try again.'
            : 'Unable to sync photos to the cloud.'
        );
      } finally {
        setIsSyncingCloud(false);
      }
    },
    []
  );

  // Auto-sync any previously uploaded local photos once owner signs in inside Edit Mode
  useEffect(() => {
    if (!isEditMode || !storageReady || !isOwnerSignedIn || !authUser) return;
    if (hasAutoSyncedRef.current) return;

    const needsGroupSync = Boolean((groupPhoto.imageDataUrl || groupPhoto.caption) && !hasCloudGroup);
    const localOverrideKeys = Object.keys(overrides);
    const needsOverridesSync = localOverrideKeys.some((id) => !cloudMemberIds.includes(id));

    if (needsGroupSync || needsOverridesSync) {
      hasAutoSyncedRef.current = true;
      void syncAllToCloud(authUser.uid, groupPhoto, overrides);
    }
  }, [
    isEditMode,
    storageReady,
    isOwnerSignedIn,
    authUser,
    groupPhoto,
    overrides,
    hasCloudGroup,
    cloudMemberIds,
    syncAllToCloud,
  ]);

  const stats = useMemo(
    () => getEnsembleStats(GATSBY_CHARACTERS, overrides),
    [overrides]
  );

  const filteredCharacters = useMemo(
    () => filterCastMembers(GATSBY_CHARACTERS, overrides, activeFilter, searchQuery),
    [overrides, activeFilter, searchQuery]
  );

  const hasUnsyncedLocalData = useMemo(() => {
    const hasLocalGroup = Boolean((groupPhoto.imageDataUrl || groupPhoto.caption) && !hasCloudGroup);
    const hasLocalOverride = Object.keys(overrides).some((id) => !cloudMemberIds.includes(id));
    return hasLocalGroup || hasLocalOverride;
  }, [groupPhoto, hasCloudGroup, overrides, cloudMemberIds]);

  const handleSignIn = useCallback(async () => {
    setCloudError(null);
    setCloudMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/unauthorized-domain') {
        const host = window.location.hostname;
        setCloudError(
          `Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains to sign in here, or upload photos using your AI Studio ?edit=1 link.`
        );
      } else if (code !== 'auth/popup-closed-by-user') {
        setCloudError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
      }
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setCloudError(null);
    setCloudMessage(null);
    hasAutoSyncedRef.current = false;
    await signOut(auth);
  }, []);

  const handleExitEditMode = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('edit');
    url.searchParams.delete('studio');
    if (url.hash === '#edit' || url.hash === '#studio') {
      url.hash = '';
    }
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    setBatchModalOpen(false);
    setIsEditMode(false);
    if (activeFilter === 'Uploaded') {
      setActiveFilter('All');
    }
  }, [activeFilter]);

  const handleUploadFile = useCallback(
    async (characterId: string, file: File): Promise<string | null> => {
      const validation = validateImageFile({
        type: file.type,
        size: file.size,
        name: file.name,
      });
      if (!validation.valid) {
        return validation.error ?? 'Invalid image file.';
      }

      try {
        const dataUrl = await processImageFileToDataUrl(file, 960, 420000);
        shouldPersistOverridesRef.current = true;
        const nextOverride = mergeMemberOverride(overrides[characterId], {
          portraitDataUrl: dataUrl,
          portraitFileName: file.name,
        });
        setOverrides((prev) => ({
          ...prev,
          [characterId]: mergeMemberOverride(prev[characterId], {
            portraitDataUrl: dataUrl,
            portraitFileName: file.name,
          }),
        }));

        if (isOwnerSignedIn && authUser) {
          void saveCloudCastMember(authUser.uid, characterId, nextOverride)
            .then(() => {
              setCloudMemberIds((prev) =>
                prev.includes(characterId) ? prev : [...prev, characterId]
              );
              setCloudMessage('Saved portrait to cloud.');
            })
            .catch(() => {
              setCloudError('Saved locally, but cloud sync failed. Check your connection.');
            });
        }
        return null;
      } catch (err) {
        return err instanceof Error ? err.message : 'Unable to process image file.';
      }
    },
    [overrides, isOwnerSignedIn, authUser]
  );

  const handleRemovePortrait = useCallback(
    (characterId: string) => {
      shouldPersistOverridesRef.current = true;
      const current = overrides[characterId];
      let nextOverride: MemberOverridesMap[string] | undefined;
      if (current) {
        const copy = { ...current };
        delete copy.portraitDataUrl;
        delete copy.portraitFileName;
        if (copy.memberName || copy.customNote) {
          nextOverride = mergeMemberOverride(copy, {});
        }
      }

      setOverrides((prev) => {
        const cur = prev[characterId];
        if (!cur) return prev;
        const next = { ...cur };
        delete next.portraitDataUrl;
        delete next.portraitFileName;
        if (!next.memberName && !next.customNote) {
          const copy = { ...prev };
          delete copy[characterId];
          return copy;
        }
        return {
          ...prev,
          [characterId]: mergeMemberOverride(next, {}),
        };
      });

      if (isOwnerSignedIn && authUser) {
        void saveCloudCastMember(authUser.uid, characterId, nextOverride).catch(() => {
          setCloudError('Updated locally, but cloud sync failed.');
        });
      }
    },
    [overrides, isOwnerSignedIn, authUser]
  );

  const handleRenameMember = useCallback(
    (characterId: string, memberName: string) => {
      shouldPersistOverridesRef.current = true;
      const nextOverride = mergeMemberOverride(overrides[characterId], {
        memberName: memberName.trim() ? memberName : undefined,
      });
      setOverrides((prev) => ({
        ...prev,
        [characterId]: mergeMemberOverride(prev[characterId], {
          memberName: memberName.trim() ? memberName : undefined,
        }),
      }));

      if (isOwnerSignedIn && authUser) {
        void saveCloudCastMember(authUser.uid, characterId, nextOverride).catch(() => {
          setCloudError('Saved locally, but cloud sync failed.');
        });
      }
    },
    [overrides, isOwnerSignedIn, authUser]
  );

  const handleSaveDetails = useCallback(
    (characterId: string, memberName: string, customNote: string) => {
      shouldPersistOverridesRef.current = true;
      const nextOverride = mergeMemberOverride(overrides[characterId], {
        memberName: memberName.trim() ? memberName.trim() : undefined,
        customNote: customNote.trim() ? customNote.trim() : undefined,
      });
      setOverrides((prev) => ({
        ...prev,
        [characterId]: mergeMemberOverride(prev[characterId], {
          memberName: memberName.trim() ? memberName.trim() : undefined,
          customNote: customNote.trim() ? customNote.trim() : undefined,
        }),
      }));

      if (isOwnerSignedIn && authUser) {
        void saveCloudCastMember(authUser.uid, characterId, nextOverride)
          .then(() => {
            setCloudMessage('Saved member details to cloud.');
          })
          .catch(() => {
            setCloudError('Saved locally, but cloud sync failed.');
          });
      }
    },
    [overrides, isOwnerSignedIn, authUser]
  );

  const handleResetAll = useCallback(() => {
    shouldPersistOverridesRef.current = false;
    const keysToDelete = Object.keys(overrides);
    setOverrides({});
    void clearCastOverrides();
    if (activeFilter === 'Uploaded') {
      setActiveFilter('All');
    }
    if (isOwnerSignedIn && keysToDelete.length > 0) {
      void clearCloudCastMembers(keysToDelete)
        .then(() => {
          setCloudMemberIds([]);
          setCloudMessage('Cleared cast uploads from cloud.');
        })
        .catch(() => {
          setCloudError('Cleared locally, but failed to clear cloud records.');
        });
    }
  }, [activeFilter, overrides, isOwnerSignedIn]);

  const handleUploadGroupPhoto = useCallback(
    async (file: File): Promise<string | null> => {
      const validation = validateImageFile({
        type: file.type,
        size: file.size,
        name: file.name,
      });
      if (!validation.valid) {
        return validation.error ?? 'Invalid image file.';
      }

      try {
        const dataUrl = await processImageFileToDataUrl(file, 1280, 520000);
        shouldPersistGroupRef.current = true;
        const nextGroup = mergeGroupPhotoState(groupPhoto, {
          imageDataUrl: dataUrl,
          fileName: file.name,
        });
        setGroupPhoto(nextGroup);

        if (isOwnerSignedIn && authUser) {
          void saveCloudGroupPhoto(authUser.uid, nextGroup)
            .then(() => {
              setHasCloudGroup(true);
              setCloudMessage('Saved group photo to cloud.');
            })
            .catch(() => {
              setCloudError('Saved locally, but cloud sync failed.');
            });
        }
        return null;
      } catch (err) {
        return err instanceof Error ? err.message : 'Unable to process image file.';
      }
    },
    [groupPhoto, isOwnerSignedIn, authUser]
  );

  const handleRemoveGroupPhoto = useCallback(() => {
    shouldPersistGroupRef.current = true;
    const next = { ...groupPhoto };
    delete next.imageDataUrl;
    delete next.fileName;
    const nextGroup = next.caption ? mergeGroupPhotoState(next, {}) : {};

    if (!next.caption) {
      shouldPersistGroupRef.current = false;
      void clearGroupPhoto();
    }
    setGroupPhoto(nextGroup);

    if (isOwnerSignedIn && authUser) {
      void saveCloudGroupPhoto(authUser.uid, nextGroup)
        .then(() => {
          setHasCloudGroup(Boolean(nextGroup.caption));
          setCloudMessage('Removed group photo from cloud.');
        })
        .catch(() => {
          setCloudError('Removed locally, but cloud sync failed.');
        });
    }
  }, [groupPhoto, isOwnerSignedIn, authUser]);

  const handleSaveGroupCaption = useCallback(
    (caption: string) => {
      shouldPersistGroupRef.current = true;
      const nextGroup = mergeGroupPhotoState(groupPhoto, {
        caption: caption.trim() ? caption.trim() : undefined,
      });
      setGroupPhoto(nextGroup);

      if (isOwnerSignedIn && authUser) {
        void saveCloudGroupPhoto(authUser.uid, nextGroup)
          .then(() => {
            setHasCloudGroup(Boolean(nextGroup.imageDataUrl || nextGroup.caption));
            setCloudMessage('Saved group caption to cloud.');
          })
          .catch(() => {
            setCloudError('Saved locally, but cloud sync failed.');
          });
      }
    },
    [groupPhoto, isOwnerSignedIn, authUser]
  );

  const handleExportCast = useCallback(() => {
    const payload: PublishedCastPayload = {
      groupPhoto,
      overrides,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'published-cast.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [groupPhoto, overrides]);

  return (
    <div id="top" className="relative min-h-screen text-[#F7F3EA]">
      {/* Fixed Text-Free Celestial Eyes Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src="/src/assets/images/gatsby_celestial_bg_1796513473318.jpg"
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          isEditMode={isEditMode}
          onOpenBatchModal={() => setBatchModalOpen(true)}
          onExitEditMode={handleExitEditMode}
        />

        <main className="flex-1">
          <HeroSection
            isEditMode={isEditMode}
            stats={stats}
            onOpenBatchModal={() => setBatchModalOpen(true)}
            onExportCast={handleExportCast}
            authReady={authReady}
            userEmail={authUser?.email ?? null}
            isOwnerSignedIn={isOwnerSignedIn}
            isSyncingCloud={isSyncingCloud}
            cloudMessage={cloudMessage}
            cloudError={cloudError}
            hasUnsyncedLocalData={hasUnsyncedLocalData}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onSyncLocalToCloud={() => {
              if (authUser) {
                void syncAllToCloud(authUser.uid, groupPhoto, overrides);
              }
            }}
          />

          <GroupPhotoSection
            isEditMode={isEditMode}
            groupPhoto={groupPhoto}
            onUploadGroupPhoto={handleUploadGroupPhoto}
            onRemoveGroupPhoto={handleRemoveGroupPhoto}
            onSaveCaption={handleSaveGroupCaption}
          />

          <PlainCharacterList
            isEditMode={isEditMode}
            filteredCharacters={filteredCharacters}
            overrides={overrides}
            activeFilter={activeFilter}
            searchQuery={searchQuery}
            onFilterChange={setActiveFilter}
            onSearchChange={setSearchQuery}
            onUploadFile={handleUploadFile}
            onRemovePortrait={handleRemovePortrait}
            onSaveDetails={handleSaveDetails}
            onResetAll={handleResetAll}
          />

          <LiteraryAnalysisSection />

          <SymbolismSection />
        </main>

        <Footer isEditMode={isEditMode} />
      </div>

      {isEditMode && (
        <BatchUploadModal
          isOpen={batchModalOpen}
          characters={GATSBY_CHARACTERS}
          overrides={overrides}
          stats={stats}
          onClose={() => setBatchModalOpen(false)}
          onUploadFile={handleUploadFile}
          onRemovePortrait={handleRemovePortrait}
          onRenameMember={handleRenameMember}
          onExportCast={handleExportCast}
        />
      )}
    </div>
  );
}

