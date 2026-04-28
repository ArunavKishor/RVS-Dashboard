function LessonPlanModal({
  isOpen,
  activeLessonPlan,
  lessonPlanColumns,
  canEdit = true,
  savedRowKey,
  activeLessonPlanKey,
  onClose,
  onUpdateField,
  onUpdateRow,
  onAddRow,
  onRemoveRow,
  onSaveRow,
  onSaveSuggestions,
}) {
  if (!isOpen || !activeLessonPlan) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6"
      onClick={onClose}
    >
      <section
        className="max-h-[94vh] w-full max-w-7xl overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_24px_56px_rgba(15,23,42,0.35)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rounded-xl bg-linear-to-r from-emerald-600 to-emerald-500 px-4 py-3 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.15em]">
            Lesson Plan
          </p>
          <h4 className="mt-1 text-lg font-bold">
            {activeLessonPlan.topic} - {activeLessonPlan.term}
          </h4>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          <label className="text-xs font-semibold text-slate-600">
            Date
            <input
              type="date"
              value={activeLessonPlan.date}
              onChange={(event) => onUpdateField("date", event.target.value)}
              readOnly={!canEdit}
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-700"
            />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            No. of Classes
            <input
              type="text"
              value={activeLessonPlan.noOfClasses}
              onChange={(event) =>
                onUpdateField("noOfClasses", event.target.value)
              }
              placeholder="e.g. 6"
              readOnly={!canEdit}
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-700"
            />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Grade
            <input
              type="text"
              value={activeLessonPlan.grade}
              onChange={(event) => onUpdateField("grade", event.target.value)}
              readOnly={!canEdit}
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-700"
            />
          </label>
          <label className="text-xs font-semibold text-slate-600 md:col-span-2 xl:col-span-2">
            Subject
            <input
              type="text"
              value={activeLessonPlan.subject}
              onChange={(event) => onUpdateField("subject", event.target.value)}
              readOnly={!canEdit}
              disabled={!canEdit}
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-700"
            />
          </label>
        </div>

        <label className="mt-4 block text-xs font-semibold text-slate-600">
          Introduction
          <textarea
            value={activeLessonPlan.introduction}
            onChange={(event) =>
              onUpdateField("introduction", event.target.value)
            }
            rows={3}
            placeholder="Write lesson introduction, objective, and context..."
            readOnly={!canEdit}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-700"
          />
        </label>

        {!canEdit && activeLessonPlan.suggestionReviewStatus && (
          <div
            className={`mt-4 rounded-lg border px-3 py-2 text-sm font-medium ${
              activeLessonPlan.suggestionReviewStatus
                .toLowerCase()
                .includes("accept")
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : activeLessonPlan.suggestionReviewStatus
                      .toLowerCase()
                      .includes("reject")
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-amber-200 bg-amber-50 text-amber-700"
            }`}
          >
            Suggestion status: {activeLessonPlan.suggestionReviewStatus}
          </div>
        )}

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-300 table-fixed border-collapse">
            <thead>
              <tr className="bg-slate-100">
                {lessonPlanColumns.map((column) => (
                  <th
                    key={column.key}
                    className="border border-slate-200 px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-600"
                  >
                    {column.label}
                  </th>
                ))}
                <th className="w-16 border border-slate-200 px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  Row
                </th>
              </tr>
            </thead>
            <tbody>
              {activeLessonPlan.rows.map((row, rowIndex) => (
                <tr key={`lesson-plan-row-${rowIndex}`}>
                  {lessonPlanColumns.map((column) => (
                    <td
                      key={`${column.key}-${rowIndex}`}
                      className="border border-slate-200 p-1.5 align-top"
                    >
                      <textarea
                        value={row[column.key]}
                        onChange={(event) =>
                          onUpdateRow(rowIndex, column.key, event.target.value)
                        }
                        rows={2}
                        readOnly={!canEdit}
                        className="w-full resize-y rounded-md border border-slate-200 px-2 py-1.5 text-xs text-slate-700 outline-none ring-0 focus:border-emerald-400"
                      />
                    </td>
                  ))}
                  <td className="border border-slate-200 p-1.5 align-top">
                    {canEdit ? (
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => onRemoveRow(rowIndex)}
                          className="w-full rounded-md bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-700"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => onSaveRow(rowIndex)}
                          className={`w-full rounded-md px-2 py-1 text-xs font-semibold ${
                            savedRowKey === `${activeLessonPlanKey}-${rowIndex}`
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-emerald-600 text-white"
                          }`}
                        >
                          {savedRowKey === `${activeLessonPlanKey}-${rowIndex}`
                            ? "Saved"
                            : "Save"}
                        </button>
                      </div>
                    ) : (
                      <p className="text-center text-xs font-semibold text-slate-500">
                        Read only
                      </p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {canEdit && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAddRow}
              className="rounded-lg bg-[#183f46] px-3 py-2 text-xs font-semibold text-white"
            >
              + Add Row
            </button>
          </div>
        )}

        <label className="mt-4 block text-xs font-semibold text-slate-600">
          Suggestions
          <textarea
            value={activeLessonPlan.suggestions || ""}
            onChange={(event) =>
              onUpdateField("suggestions", event.target.value)
            }
            rows={3}
            placeholder="Add any suggestions or notes here..."
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-700"
          />
        </label>

        {(activeLessonPlan.suggestions || "").trim() && (
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onSaveSuggestions}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
          >
            {canEdit ? "Submit for Review" : "Close"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default LessonPlanModal;
