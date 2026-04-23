import LessonPlanModal from "./LessonPlanModal";

function MyClassesSection({
  myClassCards,
  curriculumByClass,
  selectedClass,
  selectedPlanner,
  isPlannerOpen,
  termNames,
  calendarEvents,
  onOpenPlanner,
  onClosePlanner,
  onMoveTopic,
  onStartDrag,
  onSubmitForApproval,
  onApprovePlanner,
  onOpenLessonPlan,
  lessonPlanColumns,
  isLessonPlanOpen,
  activeLessonPlan,
  activeLessonPlanKey,
  savedRowKey,
  onCloseLessonPlan,
  onUpdateLessonPlanField,
  onUpdateLessonPlanRow,
  onAddLessonPlanRow,
  onRemoveLessonPlanRow,
  onSaveLessonPlanRow,
  onSaveSuggestion,
  onOpenAttendanceModal,
}) {
  return (
    <section className="mt-6" aria-label="My class cards">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xl font-semibold">My Classes</h3>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {myClassCards.map((item) => (
          <article
            className="rounded-2xl bg-white/90 p-5 shadow-[0_12px_30px_rgba(17,45,52,0.12)]"
            key={item.id}
          >
            <h4 className="text-lg font-semibold text-slate-800">
              {item.className}
            </h4>
            <p className="mt-2 text-sm text-slate-600">
              Subject: {item.subject}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700">
              Total Covered: {item.covered}%
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenPlanner(item)}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Yearly Planner
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAttendanceModal(item)}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Take Attendance
                </button>
              </div>
              <div className="flex items-center justify-end">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    curriculumByClass[item.id]?.status === "approved"
                      ? "bg-emerald-100 text-emerald-700"
                      : curriculumByClass[item.id]?.status === "pending"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {curriculumByClass[item.id]?.status === "approved"
                    ? "Approved"
                    : curriculumByClass[item.id]?.status === "pending"
                      ? "Pending Approval"
                      : "Draft Not Submitted"}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {selectedClass && selectedPlanner && isPlannerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-6"
          onClick={onClosePlanner}
        >
          <section
            className="max-h-[92vh] w-full max-w-7xl overflow-y-auto rounded-2xl bg-white/95 p-5 shadow-[0_20px_45px_rgba(17,45,52,0.24)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="text-lg font-semibold text-slate-800">
                  Yearly Curriculum Planner - {selectedClass.className} (
                  {selectedClass.subject})
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  Plan for academic year {selectedPlanner.year} using the school
                  calendar, holidays, unit tests, terminal exams, and annual
                  events.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onSubmitForApproval}
                  className="rounded-lg bg-[#183f46] px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={selectedPlanner.status === "approved"}
                >
                  Submit for Approval
                </button>
                <button
                  type="button"
                  onClick={onApprovePlanner}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={selectedPlanner.status !== "pending"}
                >
                  Approve (Management)
                </button>
                <button
                  type="button"
                  onClick={onClosePlanner}
                  className="rounded-lg bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <h5 className="text-sm font-semibold text-slate-700">
                Academic Calendar Highlights
              </h5>
              <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                {calendarEvents.map((event) => (
                  <div
                    key={`${event.date}-${event.label}`}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <p className="text-xs font-semibold text-[#d96c3f]">
                      {event.date}
                    </p>
                    <p className="text-sm text-slate-700">{event.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <h5 className="text-sm font-semibold text-slate-700">
                Topic Bank (Drag topics into any term)
              </h5>
              <div
                className="mt-2 min-h-12 rounded-lg border border-slate-200 bg-white p-2"
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => onMoveTopic("backlog")}
              >
                {selectedPlanner.backlog.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No pending topics in bank.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedPlanner.backlog.map((topic, topicIndex) => (
                      <span
                        key={`${topic}-${topicIndex}`}
                        draggable
                        onDragStart={() =>
                          onStartDrag("backlog", "", topicIndex)
                        }
                        className="cursor-grab rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-4">
              {termNames.map((termName) => (
                <div
                  key={termName}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <h5 className="text-sm font-semibold text-slate-700">
                    {termName}
                  </h5>
                  <p className="mt-1 text-xs text-slate-500">
                    Drag and drop chapters according to tests, holidays, and
                    exam windows.
                  </p>
                  <div
                    className="mt-3 min-h-48 space-y-2 rounded-lg border border-dashed border-slate-300 bg-white p-2"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => onMoveTopic("term", termName)}
                  >
                    {selectedPlanner.terms[termName].length === 0 ? (
                      <p className="text-xs text-slate-500">Drop topics here</p>
                    ) : (
                      selectedPlanner.terms[termName].map(
                        (topic, topicIndex) => (
                          <div
                            key={`${termName}-${topic}-${topicIndex}`}
                            draggable
                            onDragStart={() =>
                              onStartDrag("term", termName, topicIndex)
                            }
                            className="flex cursor-grab items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm"
                          >
                            <span>{topic}</span>
                            <button
                              type="button"
                              draggable={false}
                              onMouseDown={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                              }}
                              onClick={(event) => {
                                event.stopPropagation();
                                onOpenLessonPlan(termName, topic);
                              }}
                              className="inline-flex size-6 items-center justify-center rounded-full bg-[#183f46] text-sm font-bold text-white"
                              aria-label={`View lesson plan for ${topic}`}
                            >
                              👁️
                            </button>
                          </div>
                        ),
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>

            {selectedPlanner.status === "approved" && (
              <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                Approved by management. This curriculum is now reflected in My
                Classes for {selectedClass.className}.
              </p>
            )}
          </section>
        </div>
      )}

      <LessonPlanModal
        isOpen={isLessonPlanOpen}
        activeLessonPlan={activeLessonPlan}
        lessonPlanColumns={lessonPlanColumns}
        canEdit={false}
        savedRowKey={savedRowKey}
        activeLessonPlanKey={activeLessonPlanKey}
        onClose={onCloseLessonPlan}
        onUpdateField={onUpdateLessonPlanField}
        onUpdateRow={onUpdateLessonPlanRow}
        onAddRow={onAddLessonPlanRow}
        onRemoveRow={onRemoveLessonPlanRow}
        onSaveRow={onSaveLessonPlanRow}
        onSaveSuggestions={onSaveSuggestion}
      />
    </section>
  );
}

export default MyClassesSection;
