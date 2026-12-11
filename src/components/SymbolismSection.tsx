import { SYMBOL_PLATES } from '../data/gatsbyCast';

export function SymbolismSection() {
  return (
    <section
      id="symbols"
      aria-labelledby="symbols-heading"
      className="mx-auto max-w-[1040px] px-6 pb-14"
    >
      <div className="rounded-xl border border-white/20 bg-black/40 p-6 backdrop-blur-xs lg:p-8">
        <p className="text-xs tracking-wider text-amber-300/90">
          Motifs &amp; Geography
        </p>
        <h2
          id="symbols-heading"
          className="mt-1 font-serif text-3xl font-medium text-[#F7F3EA]"
        >
          Three Defining Symbols of the Novel
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SYMBOL_PLATES.map((plate) => (
            <article
              key={plate.id}
              className="rounded-lg border border-white/15 bg-black/30 p-5"
            >
              <p className="text-xs text-slate-400">
                {plate.index} · {plate.chapterRef}
              </p>
              <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#F7F3EA]">
                {plate.title}
              </h3>
              <p className="mt-1.5 text-sm font-medium text-[#FBBF24]">{plate.summary}</p>
              <p className="mt-2.5 border-t border-white/12 pt-2.5 text-sm leading-relaxed text-slate-200">
                {plate.analysis}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
