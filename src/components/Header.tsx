import { Eye } from 'lucide-react';
import { ArtDecoTitleLogo } from './ArtDecoTitleLogo';

interface HeaderProps {
  isEditMode: boolean;
  onOpenBatchModal: () => void;
  onExitEditMode: () => void;
}

export function Header({ isEditMode, onOpenBatchModal, onExitEditMode }: HeaderProps) {
  return (
    <header className="relative z-30 bg-transparent">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-4 px-4 pt-5 pb-2 sm:px-6 sm:pt-6">
        {/* Zone 1: Large transparent Art Deco Title Lockup */}
        <a
          href="#top"
          className="block shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B]"
        >
          <ArtDecoTitleLogo
            src="/assets/aistudio/Screenshot_20261206_080006_Google_cda69fff.jpg"
            alt="The Great Gatsby — F. Scott Fitzgerald"
            className="h-24 w-auto sm:h-36 md:h-44"
          />
        </a>

        {/* Zone 2 & 3: Navigation links + Editor-only Upload CTA */}
        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F7F3EA] drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]"
          >
            <a
              href="#characters"
              className="whitespace-nowrap shrink-0 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
            >
              Characters
            </a>
            <a
              href="#analysis"
              className="whitespace-nowrap shrink-0 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
            >
              Literary Analysis
            </a>
            <a
              href="#symbols"
              className="whitespace-nowrap shrink-0 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
            >
              Symbols
            </a>
          </nav>

          {isEditMode && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenBatchModal}
                className="inline-flex items-center justify-center rounded-md bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-neutral-950 shadow-md transition-colors hover:bg-[#FBBF24] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
              >
                Upload Portraits
              </button>
              <button
                type="button"
                onClick={onExitEditMode}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-black/45 px-3 py-2 text-xs font-medium text-[#F7F3EA] transition-colors hover:border-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Viewer Mode</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

