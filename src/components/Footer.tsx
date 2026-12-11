interface FooterProps {
  isEditMode: boolean;
}

export function Footer({ isEditMode }: FooterProps) {
  return (
    <footer className="border-t border-white/15 bg-black/55 py-8 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1040px] flex-col justify-between gap-4 px-6 text-xs text-slate-400 sm:flex-row sm:items-center">
        <div>
          <p className="font-serif text-base font-semibold text-[#F7F3EA]">The Great Gatsby</p>
          <p className="mt-1">
            {isEditMode
              ? 'Editor Mode · Portraits and edits are saved locally in your browser.'
              : 'Literary Analysis & Nine-Member Cast · F. Scott Fitzgerald (1925).'}
          </p>
        </div>
        <div className="flex items-center gap-6 text-slate-300">
          <a href="#characters" className="hover:text-[#F7F3EA]">
            Characters
          </a>
          <a href="#analysis" className="hover:text-[#F7F3EA]">
            Literary Analysis
          </a>
          <a href="#symbols" className="hover:text-[#F7F3EA]">
            Symbols
          </a>
        </div>
      </div>
    </footer>
  );
}

