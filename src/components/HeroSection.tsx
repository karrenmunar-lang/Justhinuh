import { Cloud, LogIn, LogOut, RefreshCw } from 'lucide-react';
import type { EnsembleStats } from '../utils/castLogic';

interface HeroSectionProps {
  isEditMode: boolean;
  stats: EnsembleStats;
  onOpenBatchModal: () => void;
  onExportCast: () => void;
  authReady: boolean;
  userEmail: string | null;
  isOwnerSignedIn: boolean;
  isSyncingCloud: boolean;
  cloudMessage: string | null;
  cloudError: string | null;
  hasUnsyncedLocalData: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncLocalToCloud: () => void;
}

export function HeroSection({
  isEditMode,
  stats,
  onOpenBatchModal,
  onExportCast,
  authReady,
  userEmail,
  isOwnerSignedIn,
  isSyncingCloud,
  cloudMessage,
  cloudError,
  hasUnsyncedLocalData,
  onSignIn,
  onSignOut,
  onSyncLocalToCloud,
}: HeroSectionProps) {
  return (
    <section className="mx-auto max-w-[1040px] px-6 pt-2 pb-4">
      <h1 className="sr-only">The Great Gatsby</h1>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4 text-xs text-slate-200">
        <p className="tracking-wider text-amber-300/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
          1925 · Tragedy Novel
        </p>

        {isEditMode ? (
          <div className="flex flex-wrap items-center gap-4">
            <span
              data-testid="hero-upload-progress"
              className="font-semibold text-[#FBBF24] tabular-nums"
            >
              {stats.uploadedCount} of {stats.total} Portraits Uploaded
            </span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenBatchModal}
              className="text-slate-100 underline underline-offset-4 hover:text-[#FBBF24]"
            >
              Quick Batch Upload All 9
            </button>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <button
              type="button"
              onClick={onExportCast}
              className="text-amber-200 underline underline-offset-4 hover:text-[#FBBF24]"
            >
              Export Cast JSON
            </button>
          </div>
        ) : (
          <p className="text-stone-200/90">
            F. Scott Fitzgerald · Nine-Member Ensemble Study
          </p>
        )}
      </div>

      {isEditMode && authReady && (
        <div
          data-testid="owner-cloud-sync-bar"
          className="mt-4 flex flex-col justify-between gap-3 rounded-lg border border-amber-300/30 bg-black/50 px-4 py-3 text-xs backdrop-blur-xs sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            {isOwnerSignedIn ? (
              <p className="flex items-center gap-1.5 font-medium text-emerald-300">
                <Cloud className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Cloud Sync Active ({userEmail}) — uploaded photos appear for all Vercel &amp; web viewers
                </span>
              </p>
            ) : userEmail ? (
              <p className="text-amber-200">
                Signed in as <strong>{userEmail}</strong>. Sign in with the owner Google account to publish photos to all viewers.
              </p>
            ) : (
              <p className="text-stone-200">
                Sign in with your Google account so uploaded photos appear automatically on Vercel, Share links, and all devices.
              </p>
            )}

            {hasUnsyncedLocalData && !isOwnerSignedIn && (
              <p className="text-amber-300">
                You have photos saved only in this browser — sign in to publish them to all viewers.
              </p>
            )}

            {cloudMessage && (
              <p className="text-emerald-200">{cloudMessage}</p>
            )}

            {cloudError && (
              <p role="alert" className="text-red-300">
                {cloudError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isOwnerSignedIn ? (
              <>
                <button
                  type="button"
                  onClick={onSyncLocalToCloud}
                  disabled={isSyncingCloud}
                  className="inline-flex items-center gap-1.5 rounded-md border border-amber-300/40 bg-black/40 px-3 py-1.5 text-xs font-medium text-amber-200 hover:border-[#F59E0B] hover:text-[#FBBF24] disabled:opacity-60 whitespace-nowrap"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSyncingCloud ? 'Syncing...' : 'Sync to Cloud'}</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1.5 text-xs text-stone-200 hover:text-white whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#F59E0B] px-3.5 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-[#FBBF24] whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{userEmail ? 'Switch Account' : 'Sign in to Sync Photos'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

