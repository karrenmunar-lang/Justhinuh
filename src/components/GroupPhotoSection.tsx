import { Check, Maximize2, Pencil, Trash2, Upload, Users, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import type { GroupPhotoState } from '../utils/castLogic';

interface GroupPhotoSectionProps {
  isEditMode: boolean;
  groupPhoto: GroupPhotoState;
  onUploadGroupPhoto: (file: File) => Promise<string | null>;
  onRemoveGroupPhoto: () => void;
  onSaveCaption: (caption: string) => void;
}

const DEFAULT_CAPTION = 'Nine-Member Ensemble · Group Photo';

export function GroupPhotoSection({
  isEditMode,
  groupPhoto,
  onUploadGroupPhoto,
  onRemoveGroupPhoto,
  onSaveCaption,
}: GroupPhotoSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editingCaption, setEditingCaption] = useState(false);
  const [captionDraft, setCaptionDraft] = useState('');
  const [viewerOpen, setViewerOpen] = useState(false);

  const hasPhoto = Boolean(groupPhoto.imageDataUrl);
  const displayCaption = groupPhoto.caption?.trim() || DEFAULT_CAPTION;

  useEffect(() => {
    if (!viewerOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setViewerOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewerOpen]);

  async function handleFile(file: File | undefined) {
    if (!file || !isEditMode) return;
    setErrorMsg(null);
    setIsUploading(true);
    const err = await onUploadGroupPhoto(file);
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

  function startEditingCaption() {
    setCaptionDraft(groupPhoto.caption?.trim() ?? '');
    setEditingCaption(true);
  }

  function handleSaveCaption(e: FormEvent) {
    e.preventDefault();
    onSaveCaption(captionDraft);
    setEditingCaption(false);
  }

  return (
    <section
      id="group-photo"
      data-testid="group-photo-section"
      aria-labelledby="group-photo-heading"
      className="mx-auto max-w-[1040px] px-6 pb-6"
    >
      <div className="rounded-xl border border-white/20 bg-black/38 p-5 backdrop-blur-xs md:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs tracking-wider text-amber-300/95">
              {isEditMode ? 'Group Showcase · Editable' : 'Nine-Member Ensemble'}
            </p>
            <h2
              id="group-photo-heading"
              className="mt-0.5 font-serif text-2xl font-medium text-[#F7F3EA]"
            >
              Group Photo
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasPhoto && (
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                aria-label="View group photo full size"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-black/35 px-3 py-1.5 text-xs font-medium text-[#F7F3EA] transition-colors hover:border-[#F59E0B] hover:text-[#FBBF24] whitespace-nowrap"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Full Size</span>
              </button>
            )}

            {isEditMode && (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label={hasPhoto ? 'Change group photo' : 'Upload group photo'}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#F59E0B] px-3.5 py-1.5 text-xs font-semibold text-neutral-950 transition-colors hover:bg-[#FBBF24] whitespace-nowrap"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{hasPhoto ? 'Change Group Photo' : 'Upload Group Photo'}</span>
                </button>

                {hasPhoto && (
                  <button
                    type="button"
                    onClick={onRemoveGroupPhoto}
                    aria-label="Remove group photo"
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-black/35 px-3 py-1.5 text-xs text-stone-200 transition-colors hover:border-red-400/60 hover:text-red-300 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {isEditMode && (
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFileChange}
            className="hidden"
          />
        )}

        <div
          onDragOver={isEditMode ? handleDragOver : undefined}
          onDragLeave={isEditMode ? handleDragLeave : undefined}
          onDrop={isEditMode ? handleDrop : undefined}
          className={`relative mt-4 overflow-hidden rounded-lg border transition-colors ${
            isDragging
              ? 'border-[#F59E0B] bg-[#F59E0B]/15'
              : 'border-white/25 bg-transparent'
          } ${hasPhoto ? 'w-full' : 'min-h-[210px] w-full'}`}
        >
          {hasPhoto && groupPhoto.imageDataUrl ? (
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              aria-label={`Open full size view of ${displayCaption}`}
              className="group relative block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
            >
              <img
                src={groupPhoto.imageDataUrl}
                alt={displayCaption}
                referrerPolicy="no-referrer"
                className="mx-auto block max-h-[540px] w-full object-contain"
              />
              <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-black/65 px-2.5 py-1 text-xs text-[#F7F3EA] opacity-85 transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-3 w-3" aria-hidden="true" />
                <span>Click to view</span>
              </span>
            </button>
          ) : isEditMode ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Click or drag and drop to upload group photo"
              className="flex min-h-[210px] w-full flex-col items-center justify-center px-6 py-8 text-center transition-colors hover:bg-white/5"
            >
              <Users className="h-10 w-10 text-amber-300/85" aria-hidden="true" />
              <span className="mt-3 font-serif text-xl font-medium text-[#F7F3EA]">
                Add Your Nine-Member Group Photo
              </span>
              <span className="mt-1 text-xs text-stone-300">
                Click or drag &amp; drop a group picture here — you can change it anytime
              </span>
            </button>
          ) : (
            <div className="flex min-h-[180px] w-full flex-col items-center justify-center px-6 py-8 text-center">
              <Users className="h-10 w-10 text-amber-300/80" aria-hidden="true" />
              <p className="mt-3 font-serif text-xl font-medium text-[#F7F3EA]">
                Nine-Member Ensemble Portrait
              </p>
              <p className="mt-1 text-xs text-stone-300">
                Class Literary Cast · F. Scott Fitzgerald&rsquo;s The Great Gatsby
              </p>
            </div>
          )}

          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-neutral-950/75 text-xs text-white">
              Processing group photo...
            </div>
          )}
        </div>

        {errorMsg && (
          <p role="alert" className="mt-2.5 text-xs text-red-300">
            {errorMsg}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {!editingCaption || !isEditMode ? (
            <div className="flex flex-wrap items-center gap-3">
              <p
                data-testid="group-photo-caption"
                className="text-sm italic text-stone-200"
              >
                {displayCaption}
              </p>
              {isEditMode && (
                <button
                  type="button"
                  onClick={startEditingCaption}
                  aria-label="Edit group photo caption"
                  className="inline-flex items-center gap-1 text-xs text-stone-300 underline underline-offset-4 hover:text-white"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>Edit Caption</span>
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleSaveCaption} className="flex flex-wrap items-end gap-2">
              <div>
                <label
                  htmlFor="group-photo-caption-input"
                  className="block text-[11px] text-stone-300"
                >
                  Group Photo Caption
                </label>
                <input
                  id="group-photo-caption-input"
                  type="text"
                  value={captionDraft}
                  onChange={(e) => setCaptionDraft(e.target.value)}
                  placeholder={DEFAULT_CAPTION}
                  className="mt-0.5 w-64 sm:w-80 rounded border border-white/25 bg-black/55 px-2.5 py-1 text-sm text-[#F7F3EA] focus:border-[#F59E0B] focus:outline-none"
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
                onClick={() => setEditingCaption(false)}
                className="rounded border border-white/20 px-2.5 py-1.5 text-xs text-stone-300 hover:text-white"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      </div>

      {viewerOpen && hasPhoto && groupPhoto.imageDataUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full size group photo viewer"
          data-testid="group-photo-lightbox"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
          onClick={() => setViewerOpen(false)}
        >
          <button
            type="button"
            onClick={() => setViewerOpen(false)}
            aria-label="Close group photo viewer"
            className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-black/70 px-3 py-1.5 text-xs font-medium text-[#F7F3EA] hover:bg-white/15"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Close</span>
          </button>

          <div
            className="flex max-h-[88vh] max-w-5xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={groupPhoto.imageDataUrl}
              alt={displayCaption}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto max-w-full rounded-lg border border-white/20 object-contain shadow-2xl"
            />
            <p className="mt-3 font-serif text-base italic text-[#F7F3EA] text-center">
              {displayCaption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
