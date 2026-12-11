import { Check, Pencil, Search, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import type { GatsbyCharacter } from '../data/gatsbyCast';
import {
  getDisplayMemberName,
  type CastFilter,
  type MemberOverride,
  type MemberOverridesMap,
} from '../utils/castLogic';
import { CharacterEmblem } from './CharacterEmblem';

interface PlainCharacterRowProps {
  isEditMode: boolean;
  character: GatsbyCharacter;
  override: MemberOverride | undefined;
  onUploadFile: (characterId: string, file: File) => Promise<string | null>;
  onRemovePortrait: (characterId: string) => void;
  onSaveDetails: (characterId: string, memberName: string, customNote: string) => void;
}

function PlainCharacterRow({
  isEditMode,
  character,
  override,
  onUploadFile,
  onRemovePortrait,
  onSaveDetails,
}: PlainCharacterRowProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');

  const memberName = getDisplayMemberName(character, { [character.id]: override ?? {} });
  const hasPortrait = Boolean(override?.portraitDataUrl);

  async function handleFile(file: File | undefined) {
    if (!file || !isEditMode) return;
    setErrorMsg(null);
    setIsUploading(true);
    const err = await onUploadFile(character.id, file);
    setIsUploading(false);
    if (err) {
      setErrorMsg(err);
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    void handleFile(file);
    e.target.value = '';
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    if (!isEditMode) return;
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    if (!isEditMode) return;
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    if (!isEditMode) return;
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  }

  function startEditing() {
    setNameDraft(memberName);
    setNoteDraft(override?.customNote ?? '');
    setEditing(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    onSaveDetails(character.id, nameDraft, noteDraft);
    setEditing(false);
  }

  return (
    <article
      data-testid={`character-row-${character.id}`}
      className="flex flex-col gap-6 rounded-xl border border-white/20 bg-black/38 p-5 backdrop-blur-xs md:flex-row md:p-6"
    >
      {/* Left Portrait Column */}
      <div className="w-full shrink-0 md:w-52">
        <div
          onDragOver={isEditMode ? handleDragOver : undefined}
          onDragLeave={isEditMode ? handleDragLeave : undefined}
          onDrop={isEditMode ? handleDrop : undefined}
          className={`relative aspect-[3/4] w-full overflow-hidden rounded-lg border transition-colors ${
            isDragging
              ? 'border-[#F59E0B] bg-[#F59E0B]/15'
              : 'border-white/25 bg-transparent'
          }`}
        >
          {hasPortrait && override?.portraitDataUrl ? (
            <img
              src={override.portraitDataUrl}
              alt={`${memberName} portraying ${character.characterName}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
          ) : isEditMode ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label={`Upload portrait photo for ${character.characterName} portrayed by ${memberName}`}
              className="flex h-full w-full flex-col items-center justify-center px-4 text-center transition-colors hover:bg-white/6"
            >
              <CharacterEmblem kind={character.emblem} className="h-12 w-12 text-amber-300/80" />
              <span className="mt-3 font-serif text-base font-medium text-[#F7F3EA]">
                {memberName}
              </span>
              <span className="mt-1 text-xs text-slate-300">
                Click or drop photo
              </span>
            </button>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
              <CharacterEmblem kind={character.emblem} className="h-12 w-12 text-amber-300/80" />
              <span className="mt-3 font-serif text-base font-medium text-[#F7F3EA]">
                {memberName}
              </span>
              <span className="mt-1 text-xs text-slate-300">
                {character.settingLabel}
              </span>
            </div>
          )}

          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/75 text-xs text-white">
              Processing...
            </div>
          )}
        </div>

        {isEditMode && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={
                  hasPortrait
                    ? `Replace portrait for ${character.characterName}`
                    : `Upload portrait for ${character.characterName}`
                }
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#F59E0B] px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-[#FBBF24] whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{hasPortrait ? 'Replace' : 'Upload Photo'}</span>
              </button>

              {hasPortrait && (
                <button
                  type="button"
                  onClick={() => onRemovePortrait(character.id)}
                  aria-label={`Remove portrait for ${character.characterName}`}
                  className="inline-flex items-center justify-center rounded-md border border-white/20 bg-white/5 p-1.5 text-slate-300 hover:border-red-400/60 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {errorMsg && (
              <p role="alert" className="mt-2 text-xs text-red-300">
                {errorMsg}
              </p>
            )}
          </>
        )}
      </div>

      {/* Right Character Description & Literary Analysis */}
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              <strong className="text-slate-200 tabular-nums">{character.index}</strong> ·{' '}
              {character.settingLabel} · {character.socialClass}
            </span>
            {isEditMode && (
              <span className={hasPortrait ? 'text-emerald-300' : 'text-slate-400'}>
                {hasPortrait ? 'Portrait Added' : 'Awaiting Photo'}
              </span>
            )}
          </div>

          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#F7F3EA]">
            {character.characterName}
          </h2>

          {!editing || !isEditMode ? (
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <p className="text-sm text-[#FBBF24]">
                Portrayed by{' '}
                <span data-testid={`member-name-${character.id}`} className="font-semibold">
                  {memberName}
                </span>
              </p>
              {isEditMode && (
                <button
                  type="button"
                  onClick={startEditing}
                  aria-label={`Edit member name for ${character.characterName}`}
                  className="inline-flex items-center gap-1 text-xs text-slate-300 underline underline-offset-4 hover:text-white"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>Edit Name</span>
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleSave} className="mt-2.5 flex flex-wrap items-end gap-2">
              <div>
                <label
                  htmlFor={`edit-name-${character.id}`}
                  className="block text-[11px] text-slate-300"
                >
                  Group Member Name
                </label>
                <input
                  id={`edit-name-${character.id}`}
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="mt-0.5 rounded border border-white/25 bg-black/55 px-2.5 py-1 text-sm text-[#F7F3EA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div className="flex-1 min-w-[180px]">
                <label
                  htmlFor={`edit-note-${character.id}`}
                  className="block text-[11px] text-slate-300"
                >
                  Note (Optional)
                </label>
                <input
                  id={`edit-note-${character.id}`}
                  type="text"
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Scene or costume note..."
                  className="mt-0.5 w-full rounded border border-white/25 bg-black/55 px-2.5 py-1 text-sm text-[#F7F3EA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded bg-[#F59E0B] px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-[#FBBF24]"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded border border-white/20 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
            </form>
          )}

          <p className="mt-3 text-base leading-relaxed text-[#F7F3EA]">{character.summary}</p>

          {override?.customNote && !editing && (
            <p className="mt-1.5 text-xs italic text-amber-200/90">
              Note: {override.customNote}
            </p>
          )}

          <div className="mt-4 space-y-2.5 border-t border-white/12 pt-4 text-sm leading-relaxed text-slate-200">
            <p>
              <span className="font-semibold text-amber-300">Tragic Flaw:</span>{' '}
              {character.tragicFlaw} — {character.literaryRole}
            </p>
            <p>{character.analysisParagraphs[0]}</p>
          </div>
        </div>

        <blockquote className="mt-4 border-t border-white/12 pt-3 text-sm italic text-slate-300">
          {character.keyQuote}{' '}
          <span className="not-italic text-xs text-slate-400">({character.quoteChapter})</span>
        </blockquote>
      </div>
    </article>
  );
}

interface PlainCharacterListProps {
  isEditMode: boolean;
  filteredCharacters: GatsbyCharacter[];
  overrides: MemberOverridesMap;
  activeFilter: CastFilter;
  searchQuery: string;
  onFilterChange: (filter: CastFilter) => void;
  onSearchChange: (query: string) => void;
  onUploadFile: (characterId: string, file: File) => Promise<string | null>;
  onRemovePortrait: (characterId: string) => void;
  onSaveDetails: (characterId: string, memberName: string, customNote: string) => void;
  onResetAll: () => void;
}

const FILTER_OPTIONS: { value: CastFilter; label: string }[] = [
  { value: 'All', label: 'All Nine' },
  { value: 'East & West Egg', label: 'East & West Egg' },
  { value: 'Valley of Ashes', label: 'Valley of Ashes' },
  { value: 'Underworld & Past', label: 'Underworld & Past' },
  { value: 'Uploaded', label: 'Uploaded Only' },
];

export function PlainCharacterList({
  isEditMode,
  filteredCharacters,
  overrides,
  activeFilter,
  searchQuery,
  onFilterChange,
  onSearchChange,
  onUploadFile,
  onRemovePortrait,
  onSaveDetails,
  onResetAll,
}: PlainCharacterListProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const hasAnyOverride = Object.keys(overrides).length > 0;
  const visibleFilterOptions = isEditMode
    ? FILTER_OPTIONS
    : FILTER_OPTIONS.filter((opt) => opt.value !== 'Uploaded');

  return (
    <section
      id="characters"
      aria-labelledby="characters-heading"
      className="mx-auto max-w-[1040px] px-6 py-4"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h2
          id="characters-heading"
          className="font-serif text-2xl font-medium text-[#F7F3EA]"
        >
          Nine Group Members &amp; Characters
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="plain-search" className="sr-only">
              Search character or group member
            </label>
            <input
              id="plain-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search character or member..."
              className="w-56 rounded-md border border-white/20 bg-black/45 py-1.5 pl-8 pr-3 text-xs text-[#F7F3EA] placeholder:text-stone-300 focus:border-[#F59E0B] focus:outline-none"
            />
          </div>

          {isEditMode && hasAnyOverride && !confirmingReset && (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="rounded-md border border-white/20 bg-black/45 px-3 py-1.5 text-xs text-stone-200 hover:border-red-400/60 hover:text-red-300"
            >
              Reset Uploads
            </button>
          )}

          {isEditMode && confirmingReset && (
            <div className="flex items-center gap-2 rounded-md border border-red-400/40 bg-red-950/85 px-2.5 py-1 text-xs">
              <span className="text-red-100">Clear all?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmingReset(false);
                }}
                className="font-semibold text-red-200 underline"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="text-stone-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div
        role="group"
        aria-label="Filter characters by social sphere"
        className="mt-4 flex flex-wrap items-center gap-1 rounded-lg border border-white/15 bg-black/40 p-1 backdrop-blur-xs w-fit"
      >
        {visibleFilterOptions.map((opt) => {
          const isActive = activeFilter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onFilterChange(opt.value)}
              aria-pressed={isActive}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#F59E0B] text-neutral-950 font-semibold'
                  : 'text-stone-200 hover:text-[#F7F3EA]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Plain Scrolling List of All 9 Characters */}
      {filteredCharacters.length > 0 ? (
        <div className="mt-6 space-y-6" data-testid="character-scroll-list">
          {filteredCharacters.map((char) => (
            <PlainCharacterRow
              key={char.id}
              isEditMode={isEditMode}
              character={char}
              override={overrides[char.id]}
              onUploadFile={onUploadFile}
              onRemovePortrait={onRemovePortrait}
              onSaveDetails={onSaveDetails}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-white/20 bg-black/40 p-8 text-center backdrop-blur-xs">
          <p className="font-serif text-xl text-[#F7F3EA]">No matching characters found.</p>
          <button
            type="button"
            onClick={() => {
              onFilterChange('All');
              onSearchChange('');
            }}
            className="mt-3 rounded-md border border-white/20 px-4 py-1.5 text-xs text-stone-200 hover:bg-white/10"
          >
            Show All Nine Characters
          </button>
        </div>
      )}
    </section>
  );
}

