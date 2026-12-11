import { Trash2, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type { GatsbyCharacter } from '../data/gatsbyCast';
import {
  getDisplayMemberName,
  type EnsembleStats,
  type MemberOverridesMap,
} from '../utils/castLogic';
import { CharacterEmblem } from './CharacterEmblem';

interface BatchUploadModalProps {
  isOpen: boolean;
  characters: GatsbyCharacter[];
  overrides: MemberOverridesMap;
  stats: EnsembleStats;
  onClose: () => void;
  onUploadFile: (characterId: string, file: File) => Promise<string | null>;
  onRemovePortrait: (characterId: string) => void;
  onRenameMember: (characterId: string, name: string) => void;
  onExportCast: () => void;
}

export function BatchUploadModal({
  isOpen,
  characters,
  overrides,
  stats,
  onClose,
  onUploadFile,
  onRemovePortrait,
  onRenameMember,
  onExportCast,
}: BatchUploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [targetCharId, setTargetCharId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function triggerUploadFor(charId: string) {
    setTargetCharId(charId);
    setErrorMsg(null);
    fileInputRef.current?.click();
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !targetCharId) return;
    const err = await onUploadFile(targetCharId, file);
    if (err) {
      setErrorMsg(err);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="batch-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/20 bg-neutral-950/95 p-6 text-[#F7F3EA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/12 pb-4">
          <div>
            <p className="text-xs font-medium text-amber-300 tabular-nums">
              {stats.uploadedCount} of {stats.total} Portraits Uploaded
            </p>
            <h2
              id="batch-modal-title"
              className="mt-1 font-serif text-2xl font-semibold text-[#F7F3EA] sm:text-3xl"
            >
              Nine-Member Group Roster &amp; Photo Upload
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close roster upload dialog"
            className="rounded-md border border-white/20 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleFileChange}
          className="sr-only"
        />

        {errorMsg && (
          <p role="alert" className="mt-4 rounded-md bg-red-950/80 px-3 py-2 text-xs font-medium text-red-200">
            {errorMsg}
          </p>
        )}

        <div className="mt-4 divide-y divide-white/12">
          {characters.map((char) => {
            const override = overrides[char.id];
            const hasPortrait = Boolean(override?.portraitDataUrl);
            const displayName = getDisplayMemberName(char, overrides);

            return (
              <div
                key={char.id}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="h-14 w-12 shrink-0 overflow-hidden rounded-md border border-white/20 bg-transparent">
                    {hasPortrait && override?.portraitDataUrl ? (
                      <img
                        src={override.portraitDataUrl}
                        alt={`${displayName} as ${char.characterName}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-amber-300/80">
                        <CharacterEmblem kind={char.emblem} className="h-7 w-7" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="tabular-nums font-medium text-slate-200">{char.index}</span>
                      <span aria-hidden="true">·</span>
                      <span>{char.characterName}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <label htmlFor={`roster-name-${char.id}`} className="sr-only">
                        Member name for {char.characterName}
                      </label>
                      <input
                        id={`roster-name-${char.id}`}
                        type="text"
                        value={displayName}
                        onChange={(e) => onRenameMember(char.id, e.target.value)}
                        placeholder={`Member for ${char.characterName}`}
                        className="w-full max-w-xs rounded-md border border-white/20 bg-black/60 px-2.5 py-1.5 text-sm font-medium text-[#F7F3EA] focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => triggerUploadFor(char.id)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#F59E0B] px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-[#FBBF24] whitespace-nowrap"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{hasPortrait ? 'Replace' : 'Upload'}</span>
                  </button>
                  {hasPortrait && (
                    <button
                      type="button"
                      onClick={() => onRemovePortrait(char.id)}
                      aria-label={`Remove photo for ${char.characterName}`}
                      className="inline-flex items-center justify-center rounded-md border border-white/20 p-1.5 text-slate-300 hover:border-red-400/60 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-4">
          <button
            type="button"
            onClick={onExportCast}
            className="rounded-md border border-amber-300/40 bg-black/50 px-4 py-2 text-xs font-medium text-amber-200 hover:border-[#F59E0B] hover:text-[#FBBF24]"
          >
            Export Cast JSON (for Vercel / Netlify)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-white/25 bg-white/10 px-5 py-2 text-xs font-medium text-[#F7F3EA] hover:bg-white/20"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
