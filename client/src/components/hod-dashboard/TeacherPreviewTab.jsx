function TeacherPreviewTab() {
  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white/95 p-6 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16a34a]">
          Preview Mode
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
          Teacher Lesson Plan Preview
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
          This view shows the lesson plan structure teachers will see. Standards
          are locked, while only teacher-editable fields remain active.
        </p>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-800">
                Learning Outcomes 🔒
              </p>
              <p className="mt-2">Read-only, synced from HOD standards.</p>
              <button
                type="button"
                className="mt-3 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700"
              >
                View
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-800">
                Assessment Criteria 🔒
              </p>
              <p className="mt-2">Read-only, standardized across teachers.</p>
              <button
                type="button"
                className="mt-3 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700"
              >
                View
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-800">
                Reference Material 🔒
              </p>
              <p className="mt-2">
                Books, worksheets, syllabus mapping, downloads.
              </p>
              <button
                type="button"
                className="mt-3 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700"
              >
                View / Download
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-800">
                Teacher Editable Sections
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Introduction</li>
                <li>Activity</li>
                <li>Assignment</li>
              </ul>
              <button
                type="button"
                className="mt-3 rounded-lg bg-[#183f46] px-3 py-2 text-xs font-semibold text-white"
              >
                Request Change
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TeacherPreviewTab;
