function ApprovalsTab({ approvals }) {
  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white/95 p-6 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16a34a]">
          Approval Workflow
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
          Pending Approvals
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
          Review curriculum definitions sent by teachers and approve or reject
          them before they are used in the teacher lesson-plan flow.
        </p>

        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="min-w-225 w-full border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-200 px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Class
                </th>
                <th className="border border-slate-200 px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Subject
                </th>
                <th className="border border-slate-200 px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Topic
                </th>
                <th className="border border-slate-200 px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Teacher
                </th>
                <th className="border border-slate-200 px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Status
                </th>
                <th className="border border-slate-200 px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {approvals.map((approval) => (
                <tr
                  key={`${approval.className}-${approval.subject}-${approval.topic}`}
                >
                  <td className="border border-slate-200 px-3 py-3 text-sm text-slate-700">
                    {approval.className}
                  </td>
                  <td className="border border-slate-200 px-3 py-3 text-sm text-slate-700">
                    {approval.subject}
                  </td>
                  <td className="border border-slate-200 px-3 py-3 text-sm text-slate-700">
                    {approval.topic}
                  </td>
                  <td className="border border-slate-200 px-3 py-3 text-sm text-slate-700">
                    {approval.teacher}
                  </td>
                  <td className="border border-slate-200 px-3 py-3 text-sm">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${approval.status === "Approved" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
                    >
                      {approval.status}
                    </span>
                  </td>
                  <td className="border border-slate-200 px-3 py-3 text-sm">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="rounded-lg bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-700"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        className="rounded-lg bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
                      >
                        Comment
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default ApprovalsTab;
