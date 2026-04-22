function OverviewSection({ classes }) {
  return (
    <>
      <section
        className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
        aria-label="Overview metrics"
      >
        <article className="rounded-2xl bg-[#fffaf2] p-5 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
          <h3 className="text-sm font-medium text-slate-600">Total Students</h3>
          <p className="mt-2 text-3xl font-bold">90</p>
          <span className="text-sm text-slate-500">
            Across all active classes
          </span>
        </article>
        <article className="rounded-2xl bg-[#fffaf2] p-5 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
          <h3 className="text-sm font-medium text-slate-600">
            Attendance Today
          </h3>
          <p className="mt-2 text-3xl font-bold">94%</p>
          <span className="text-sm text-slate-500">8 students absent</span>
        </article>
        <article className="rounded-2xl bg-[#fffaf2] p-5 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
          <h3 className="text-sm font-medium text-slate-600">
            Assignments to Review
          </h3>
          <p className="mt-2 text-3xl font-bold">18</p>
          <span className="text-sm text-slate-500">Due by 6:00 PM</span>
        </article>
      </section>

      <section className="mt-6" aria-label="My classes preview">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xl font-semibold">My Classes</h3>
          <button
            type="button"
            className="rounded-lg bg-[#183f46] px-4 py-2 text-sm font-semibold text-[#f2f8f9]"
          >
            View all
          </button>
        </div>

        <div className="grid gap-3">
          {classes.map((classroom) => (
            <article
              className="grid gap-3 rounded-2xl bg-white/90 p-4 shadow-[0_12px_30px_rgba(17,45,52,0.12)] md:grid-cols-[1.4fr_1fr] md:items-center"
              key={classroom.name}
            >
              <div>
                <h4 className="text-base font-semibold">{classroom.name}</h4>
                <p className="mt-1 text-sm text-slate-600">
                  {classroom.students} students - {classroom.room}
                </p>
              </div>

              <div>
                <span className="text-sm text-slate-600">Course progress</span>
                <div
                  className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200"
                  role="progressbar"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={classroom.progress}
                >
                  <div
                    className="h-full bg-linear-to-r from-[#d96c3f] to-[#f4bfa2]"
                    style={{ width: `${classroom.progress}%` }}
                  />
                </div>
                <strong className="mt-2 block text-sm">
                  {classroom.progress}%
                </strong>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default OverviewSection;
