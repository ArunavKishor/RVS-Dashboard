import { useEffect, useMemo, useState } from "react";
import LessonPlanModal from "./LessonPlanModal";
import { getHodPlannerForClass } from "../../sharedPlannerStore";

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
  const [progressByClass, setProgressByClass] = useState(() =>
    Object.fromEntries(myClassCards.map((item) => [item.id, item.covered])),
  );
  const [activeClassIdLocal, setActiveClassIdLocal] = useState("");
  const [expandedTopicKey, setExpandedTopicKey] = useState("");
  const [expandedSubtopicKey, setExpandedSubtopicKey] = useState("");
  const [subtopicFieldsByKey, setSubtopicFieldsByKey] = useState({});

  const TERM_SEQUENCE = termNames;

  const normalizeTopicKey = (topic = "") => topic.trim().toLowerCase();

  const getTopicRows = (item) => {
    const planner = curriculumByClass?.[item.id];
    if (!planner) {
      return [];
    }

    const rows = [];
    TERM_SEQUENCE.forEach((termName) => {
      const topics = planner.terms?.[termName] ?? [];
      topics.forEach((topic) => {
        if (!topic?.trim()) return;
        rows.push({ topic, term: termName });
      });
    });

    return rows;
  };

  const getChapterRows = (className, topicName) => {
    const planner = getHodPlannerForClass(className);
    if (!planner) return [];

    const topicKey = normalizeTopicKey(topicName);
    const topicPlan =
      planner.lessonPlansByTopic?.[topicKey] ??
      (normalizeTopicKey(planner.topic ?? "") === topicKey ? planner : null);

    if (!topicPlan?.rows?.length) return [];

    return topicPlan.rows
      .map((row) => row?.keyConcept?.trim())
      .filter(Boolean)
      .filter(
        (chapter, index, all) =>
          all.findIndex((c) => c.toLowerCase() === chapter.toLowerCase()) ===
          index,
      );
  };

  const totalAverage = useMemo(() => {
    const values = Object.values(progressByClass);
    if (values.length === 0) return 0;
    const total = values.reduce((s, v) => s + Number(v || 0), 0);
    return Math.round(total / values.length);
  }, [progressByClass]);

  const updateProgress = (classId, value) => {
    setProgressByClass((prev) => ({ ...prev, [classId]: Number(value) }));
  };

  const ensureSubtopicFields = (subtopicKey) => {
    setSubtopicFieldsByKey((prev) => {
      if (prev[subtopicKey]) return prev;
      return {
        ...prev,
        [subtopicKey]: {
          status: "",
          date: new Date().toISOString().slice(0, 10),
          startDate: "",
          endDate: "",
        },
      };
    });
  };

  const updateSubtopicField = (subtopicKey, field, value) => {
    setSubtopicFieldsByKey((prev) => {
      const current = prev[subtopicKey] ?? {
        status: "",
        date: new Date().toISOString().slice(0, 10),
        startDate: "",
        endDate: "",
      };
      const next = { ...current, [field]: value };

      if (
        field === "status" &&
        (value === "Started" || value === "Both") &&
        !current.startDate
      ) {
        next.startDate = current.date || new Date().toISOString().slice(0, 10);
      }
      if (
        field === "status" &&
        (value === "Ended" || value === "Both") &&
        !current.endDate
      ) {
        next.endDate = current.date || new Date().toISOString().slice(0, 10);
      }
      if (
        field === "date" &&
        (current.status === "Started" || current.status === "Both")
      ) {
        next.startDate = value;
      }
      if (
        field === "date" &&
        (current.status === "Ended" || current.status === "Both")
      ) {
        next.endDate = value;
      }

      return { ...prev, [subtopicKey]: next };
    });
  };

  const getTopicDateFromSubtopics = (topicId, chapters) => {
    const startDates = [];
    const endDates = [];
    for (let i = 0; i < chapters.length; i += 1) {
      const chapter = chapters[i];
      const subtopicKey = `${topicId}::${i}::${chapter}`;
      const fields = subtopicFieldsByKey[subtopicKey];
      if (fields?.startDate) startDates.push(fields.startDate);
      if (fields?.endDate) endDates.push(fields.endDate);
    }
    if (startDates.length > 0 && endDates.length > 0) {
      const earliestStart = [...startDates].sort()[0];
      const latestEnd = [...endDates].sort().at(-1);
      return `${new Date(earliestStart).toLocaleDateString()} - ${new Date(latestEnd).toLocaleDateString()}`;
    }
    if (startDates.length > 0)
      return new Date([...startDates].sort()[0]).toLocaleDateString();
    if (endDates.length > 0)
      return new Date([...endDates].sort().at(-1)).toLocaleDateString();
    return "";
  };
  return (
    <section className="mt-6" aria-label="My class cards">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold">My Classes</h3>
          <div className="mt-1 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Average Progress: {totalAverage}%
          </div>
        </div>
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
              Total Covered: {progressByClass[item.id]}%
            </p>
            <div className="mt-3">
              <div className="flex items-center justify-between text-sm font-medium text-slate-700">
                <span>Coverage</span>
                <span>{progressByClass[item.id]}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={progressByClass[item.id]}
                onChange={(e) => updateProgress(item.id, e.target.value)}
                className="mt-2 w-full accent-emerald-600"
              />
            </div>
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
                <button
                  type="button"
                  onClick={() => setActiveClassIdLocal(item.id)}
                  className="rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-600"
                >
                  Progress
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

      {(() => {
        const activeClassLocal = myClassCards.find(
          (c) => c.id === activeClassIdLocal,
        );
        const activeTopicRows = activeClassLocal
          ? getTopicRows(activeClassLocal)
          : [];

        if (!activeClassLocal) return null;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/55 p-4"
            onClick={() => {
              setActiveClassIdLocal("");
              setExpandedTopicKey("");
              setExpandedSubtopicKey("");
            }}
          >
            <section
              className="max-h-[94vh] w-full max-w-6xl overflow-y-auto rounded-3xl border border-blue-100 bg-linear-to-br from-white via-blue-50 to-blue-100 p-7 shadow-[0_28px_70px_rgba(30,64,175,0.28)]"
              aria-label={`Assigned topics for ${activeClassLocal.className}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">
                    {activeClassLocal.className} - {activeClassLocal.subject}
                  </p>
                  <h4 className="mt-1 text-3xl font-semibold text-blue-950">
                    Assigned Topics Progress
                  </h4>
                </div>
                <div className="flex items-center gap-3">
                  <div className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Coverage: {progressByClass[activeClassLocal.id]}%
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveClassIdLocal("");
                      setExpandedTopicKey("");
                      setExpandedSubtopicKey("");
                    }}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {activeTopicRows.length > 0 ? (
                  activeTopicRows.map((topicRow, index) => {
                    const topicId = `${topicRow.topic}-${index}`;
                    const isExpanded = expandedTopicKey === topicId;
                    const chapters = getChapterRows(
                      activeClassLocal.className,
                      topicRow.topic,
                    );
                    const topicDateLabel = getTopicDateFromSubtopics(
                      topicId,
                      chapters,
                    );

                    return (
                      <article
                        key={topicId}
                        className="rounded-xl border border-blue-200 bg-white shadow-[0_8px_20px_rgba(59,130,246,0.15)]"
                      >
                        <button
                          type="button"
                          className="flex w-full items-center justify-between px-5 py-4 text-left"
                          onClick={() =>
                            setExpandedTopicKey((p) =>
                              p === topicId ? "" : topicId,
                            )
                          }
                        >
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-300 bg-white text-blue-800">
                              ■
                            </span>
                            <p className="text-xl font-medium text-blue-950">
                              {topicRow.topic}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            {topicDateLabel && (
                              <p className="text-xl text-blue-700">
                                ({topicDateLabel})
                              </p>
                            )}
                            <span
                              className="text-lg font-semibold text-blue-700"
                              aria-hidden
                            >
                              {isExpanded ? "-" : "+"}
                            </span>
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="border-t border-blue-100 bg-blue-50 px-6 py-4">
                            {chapters.length > 0 ? (
                              <div className="space-y-3">
                                {chapters.map((chapter, chapterIndex) => {
                                  const subtopicKey = `${topicId}::${chapterIndex}::${chapter}`;
                                  const isSubtopicExpanded =
                                    expandedSubtopicKey === subtopicKey;
                                  const subtopicFields = subtopicFieldsByKey[
                                    subtopicKey
                                  ] ?? {
                                    status: "",
                                    date: new Date().toISOString().slice(0, 10),
                                    startDate: "",
                                    endDate: "",
                                  };

                                  return (
                                    <div
                                      key={`${chapter}-${chapterIndex}`}
                                      className="rounded-md border border-blue-300 bg-blue-100/80 shadow-sm"
                                    >
                                      <button
                                        type="button"
                                        className="flex w-full items-center justify-between px-4 py-2.5 text-left"
                                        onClick={() => {
                                          const next = isSubtopicExpanded
                                            ? ""
                                            : subtopicKey;
                                          setExpandedSubtopicKey(next);
                                          if (!isSubtopicExpanded)
                                            ensureSubtopicFields(subtopicKey);
                                        }}
                                      >
                                        <div className="flex items-center gap-3">
                                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-blue-500 text-white">
                                            •
                                          </span>
                                          <div>
                                            <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-600">
                                              Sub topic
                                            </p>
                                            <p className="text-2xl font-medium text-blue-950">
                                              {chapter}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                          <span className="text-lg font-semibold text-blue-700">
                                            {isSubtopicExpanded ? "-" : "+"}
                                          </span>
                                        </div>
                                      </button>

                                      {isSubtopicExpanded && (
                                        <div className="border-t border-blue-200 bg-white px-4 py-4">
                                          <div className="grid grid-cols-1 gap-3 md:grid-cols-[220px_1fr]">
                                            <label className="block">
                                              <span className="mb-1 block text-xs font-semibold uppercase tracking-widest text-blue-700">
                                                Status
                                              </span>
                                              <select
                                                value={subtopicFields.status}
                                                onChange={(e) =>
                                                  updateSubtopicField(
                                                    subtopicKey,
                                                    "status",
                                                    e.target.value,
                                                  )
                                                }
                                                className="w-full rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-950 outline-none transition focus:border-blue-500"
                                              >
                                                <option value="">
                                                  Select status
                                                </option>
                                                <option value="Started">
                                                  Started
                                                </option>
                                                <option value="Ended">
                                                  Ended
                                                </option>
                                                <option value="Both">
                                                  Both
                                                </option>
                                              </select>
                                            </label>

                                            <div className="block">
                                              <span className="mb-1 block text-xs font-semibold uppercase tracking-widest text-blue-700">
                                                Date
                                              </span>
                                              <div className="relative">
                                                <input
                                                  id={`date-${subtopicKey}`}
                                                  type="date"
                                                  value={subtopicFields.date}
                                                  onChange={(e) =>
                                                    updateSubtopicField(
                                                      subtopicKey,
                                                      "date",
                                                      e.target.value,
                                                    )
                                                  }
                                                  className="no-native-date-picker w-full rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 pr-11 text-sm font-medium text-blue-950 outline-none transition focus:border-blue-500"
                                                />
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    const input =
                                                      document.getElementById(
                                                        `date-${subtopicKey}`,
                                                      );
                                                    input?.showPicker?.();
                                                    input?.focus();
                                                  }}
                                                  className="absolute inset-y-0 right-0 flex items-center px-3 text-blue-700"
                                                  aria-label="Open calendar"
                                                >
                                                  <svg
                                                    className="h-5 w-5"
                                                    viewBox="0 0 20 20"
                                                    fill="none"
                                                  >
                                                    <path
                                                      d="M6 2.5V5M14 2.5V5M3.5 7.5H16.5M4.5 4.5H15.5C16.3284 4.5 17 5.17157 17 6V16C17 16.8284 16.3284 17.5 15.5 17.5H4.5C3.67157 17.5 3 16.8284 3 16V6C3 5.17157 3.67157 4.5 4.5 4.5Z"
                                                      stroke="currentColor"
                                                      strokeWidth="1.6"
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                    />
                                                  </svg>
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <p className="text-sm text-blue-800">
                                No chapter details are available for this topic
                                yet.
                              </p>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })
                ) : (
                  <article className="rounded-xl border border-blue-200 bg-white px-5 py-4">
                    <p className="text-base text-blue-900">
                      No assigned topics yet. Add topics in the class planner
                      first.
                    </p>
                  </article>
                )}
              </div>
            </section>
          </div>
        );
      })()}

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
