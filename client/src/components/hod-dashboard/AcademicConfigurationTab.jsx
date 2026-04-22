function AcademicConfigurationTab({ items }) {
  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white/95 p-6 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16a34a]">
          Optional but Powerful
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
          Academic Configuration
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
          Define default methodologies, suggested teaching aids, and a
          topic-wise activity bank. Teachers can consume these as recommended
          standards when building lesson plans.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {items.map((item) => (
            <article
              key={item}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <h3 className="text-base font-semibold text-slate-800">{item}</h3>
              <div className="mt-3 space-y-2">
                <div className="rounded-lg bg-white px-3 py-2 text-sm text-slate-700">
                  Lecture
                </div>
                <div className="rounded-lg bg-white px-3 py-2 text-sm text-slate-700">
                  Activity-Based
                </div>
                <div className="rounded-lg bg-white px-3 py-2 text-sm text-slate-700">
                  Group Discussion
                </div>
              </div>
              <button
                type="button"
                className="mt-4 rounded-lg bg-[#183f46] px-3 py-2 text-xs font-semibold text-white"
              >
                + Add Custom
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AcademicConfigurationTab;
