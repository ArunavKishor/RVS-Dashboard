import { useMemo, useState } from "react";

function UpdateProgressSection({ myClassCards }) {
  const [progressByClass, setProgressByClass] = useState(() =>
    Object.fromEntries(myClassCards.map((item) => [item.id, item.covered])),
  );

  const totalAverage = useMemo(() => {
    const values = Object.values(progressByClass);
    if (values.length === 0) {
      return 0;
    }

    const total = values.reduce((sum, value) => sum + Number(value || 0), 0);
    return Math.round(total / values.length);
  }, [progressByClass]);

  const updateProgress = (classId, value) => {
    setProgressByClass((prev) => ({
      ...prev,
      [classId]: Number(value),
    }));
  };

  return (
    <section className="mt-6" aria-label="Update class progress">
      <div className="mb-4 rounded-2xl bg-white/90 p-5 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#d96c3f]">
          Progress Tracker
        </p>
        <h3 className="mt-2 text-xl font-semibold text-slate-800">
          Update Progress
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          Adjust completion percentage for each class based on completed topics,
          assessments, and revision sessions.
        </p>
        <div className="mt-4 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Average Progress: {totalAverage}%
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {myClassCards.map((item) => {
          const value = progressByClass[item.id] ?? 0;
          return (
            <article
              key={item.id}
              className="rounded-2xl bg-white/90 p-5 shadow-[0_12px_30px_rgba(17,45,52,0.12)]"
            >
              <h4 className="text-lg font-semibold text-slate-800">
                {item.className}
              </h4>
              <p className="mt-1 text-sm text-slate-600">Subject: {item.subject}</p>

              <div className="mt-4">
                <div className="flex items-center justify-between text-sm font-medium text-slate-700">
                  <span>Coverage</span>
                  <span>{value}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={value}
                  onChange={(event) => updateProgress(item.id, event.target.value)}
                  className="mt-2 w-full accent-emerald-600"
                />
              </div>

              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${value}%` }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default UpdateProgressSection;
