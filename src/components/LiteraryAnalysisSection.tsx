import { ANALYSIS_SECTIONS } from '../data/gatsbyCast';

export function LiteraryAnalysisSection() {
  return (
    <section
      id="analysis"
      aria-labelledby="analysis-heading"
      className="mx-auto max-w-[1040px] px-6 py-12"
    >
      <div className="rounded-xl border border-white/20 bg-black/40 p-6 backdrop-blur-xs lg:p-8">
        <p className="text-xs tracking-wider text-amber-300/90">
          Critical Essay
        </p>
        <h2
          id="analysis-heading"
          className="mt-1 font-serif text-3xl font-medium text-[#F7F3EA]"
        >
          Anatomy of an American Tragedy
        </h2>

        <blockquote className="my-6 border-y border-white/15 py-5">
          <p className="font-serif text-xl italic leading-snug text-[#F7F3EA] sm:text-2xl">
            “So we beat on, boats against the current, borne back ceaselessly into the past.”
          </p>
          <footer className="mt-2 text-xs text-slate-400">
            F. Scott Fitzgerald, The Great Gatsby · Chapter IX
          </footer>
        </blockquote>

        <div className="space-y-8">
          {ANALYSIS_SECTIONS.map((section) => (
            <article key={section.id} className="border-b border-white/12 pb-6 last:border-b-0 last:pb-0">
              <p className="text-xs font-medium text-[#FBBF24]">
                {section.index} · {section.subtitle}
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#F7F3EA]">
                {section.title}
              </h3>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
