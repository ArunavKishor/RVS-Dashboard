import { useEffect, useMemo, useState } from "react";
import { getHodPlannerForClass } from "../../sharedPlannerStore";

const TERM_DISPLAY = {
  "Unit Test 1": "25 Mar - 27 Mar",
  "Term 1": "30 Mar - Present",
  "Unit Test 2": "22 Apr - Present",
  "Term 2": "Not Started",
};

const TERM_STATUS = {
  "Unit Test 1": "completed",
  "Term 1": "in-progress",
  "Unit Test 2": "in-progress",
  "Term 2": "not-started",
};

const TERM_SEQUENCE = ["Unit Test 1", "Term 1", "Unit Test 2", "Term 2"];
const normalizeTopicKey = (topic = "") => topic.trim().toLowerCase();
const getTodayDateValue = () => new Date().toISOString().slice(0, 10);

const formatDateLabel = (dateValue = "") => {
  if (!dateValue) {
    return "";
  }

  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function StatusIcon() {
  return (
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-300 bg-white text-blue-800">
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
        <rect
          x="5"
          y="9"
          width="10"
          height="7"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M7.5 9V7.4C7.5 6 8.6 5 10 5C11.4 5 12.5 6 12.5 7.4V9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function UpdateProgressSection({
  myClassCards,
  curriculumByClass,
  initialActiveClassId = "",
}) {
  const [progressByClass, setProgressByClass] = useState(() =>
    Object.fromEntries(myClassCards.map((item) => [item.id, item.covered])),
  );
  const [activeClassId, setActiveClassId] = useState("");
  const [expandedTopicKey, setExpandedTopicKey] = useState("");
  const [expandedSubtopicKey, setExpandedSubtopicKey] = useState("");
  const [subtopicFieldsByKey, setSubtopicFieldsByKey] = useState({});

  useEffect(() => {
    if (initialActiveClassId) {
      setActiveClassId(initialActiveClassId);
    }
  }, [initialActiveClassId]);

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

  const getTopicRows = (item) => {
    const planner = curriculumByClass?.[item.id];
    if (!planner) {
      return [];
    }

    const rows = [];

    TERM_SEQUENCE.forEach((termName) => {
      const topics = planner.terms?.[termName] ?? [];
      topics.forEach((topic) => {
        if (!topic?.trim()) {
          return;
        }

        rows.push({
          topic,
          dateLabel: TERM_DISPLAY[termName] ?? "Not Started",
          status: TERM_STATUS[termName] ?? "not-started",
        });
      });
    });

    return rows;
  };

  const getChapterRows = (className, topicName) => {
    const planner = getHodPlannerForClass(className);
    if (!planner) {
      return [];
    }

    const topicKey = normalizeTopicKey(topicName);
    const topicPlan =
      planner.lessonPlansByTopic?.[topicKey] ??
      (normalizeTopicKey(planner.topic ?? "") === topicKey ? planner : null);

    if (!topicPlan?.rows?.length) {
      return [];
    }

    return topicPlan.rows
      .map((row) => row?.keyConcept?.trim())
      .filter(Boolean)
      .filter(
        (chapter, index, allChapters) =>
          allChapters.findIndex(
            (candidate) => candidate.toLowerCase() === chapter.toLowerCase(),
          ) === index,
      );
  };

  const activeClass = myClassCards.find((item) => item.id === activeClassId);
  const activeTopicRows = activeClass ? getTopicRows(activeClass) : [];

  const ensureSubtopicFields = (subtopicKey) => {
    setSubtopicFieldsByKey((prev) => {
      if (prev[subtopicKey]) {
        return prev;
      }

      return {
        ...prev,
        [subtopicKey]: {
          status: "",
          date: getTodayDateValue(),
          startDate: "",
          endDate: "",
        },
      };
    });
  };

  const updateSubtopicField = (subtopicKey, field, value) => {
    setSubtopicFieldsByKey((prev) => {
      const currentFields = prev[subtopicKey] ?? {
        status: "",
        date: getTodayDateValue(),
        startDate: "",
        endDate: "",
      };

      const nextFields = {
        ...currentFields,
        [field]: value,
      };

      if (
        field === "status" &&
        (value === "Started" || value === "Both") &&
        !currentFields.startDate
      ) {
        nextFields.startDate = currentFields.date || getTodayDateValue();
      }

      if (
        field === "status" &&
        (value === "Ended" || value === "Both") &&
        !currentFields.endDate
      ) {
        nextFields.endDate = currentFields.date || getTodayDateValue();
      }

      if (
        field === "date" &&
        (currentFields.status === "Started" || currentFields.status === "Both")
      ) {
        nextFields.startDate = value;
      }

      if (
        field === "date" &&
        (currentFields.status === "Ended" || currentFields.status === "Both")
      ) {
        nextFields.endDate = value;
      }

      return {
        ...prev,
        [subtopicKey]: nextFields,
      };
    });
  };

  const getTopicDateFromSubtopics = (topicId, chapters) => {
    const startDates = [];
    const endDates = [];

    for (
      let chapterIndex = 0;
      chapterIndex < chapters.length;
      chapterIndex += 1
    ) {
      const chapter = chapters[chapterIndex];
      const subtopicKey = `${topicId}::${chapterIndex}::${chapter}`;
      const fields = subtopicFieldsByKey[subtopicKey];

      if (fields?.startDate) {
        startDates.push(fields.startDate);
      }

      if (fields?.endDate) {
        endDates.push(fields.endDate);
      }
    }

    if (startDates.length > 0 && endDates.length > 0) {
      const earliestStart = [...startDates].sort()[0];
      const latestEnd = [...endDates].sort().at(-1);
      return `${formatDateLabel(earliestStart)} - ${formatDateLabel(latestEnd)}`;
    }

    if (startDates.length > 0) {
      const earliestStart = [...startDates].sort()[0];
      return formatDateLabel(earliestStart);
    }

    if (endDates.length > 0) {
      const latestEnd = [...endDates].sort().at(-1);
      return formatDateLabel(latestEnd);
    }

    return "";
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
              <p className="mt-1 text-sm text-slate-600">
                Subject: {item.subject}
              </p>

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
                  onChange={(event) =>
                    updateProgress(item.id, event.target.value)
                  }
                  className="mt-2 w-full accent-emerald-600"
                />
              </div>

              <button
                type="button"
                onClick={() => setActiveClassId(item.id)}
                className="mt-4 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white"
              >
                Update Progress
              </button>
            </article>
          );
        })}
      </div>

      {activeClass && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/55 p-4"
          onClick={() => {
            setActiveClassId("");
            setExpandedTopicKey("");
            setExpandedSubtopicKey("");
          }}
        >
          <section
            className="max-h-[94vh] w-full max-w-6xl overflow-y-auto rounded-3xl border border-blue-100 bg-linear-to-br from-white via-blue-50 to-blue-100 p-7 shadow-[0_28px_70px_rgba(30,64,175,0.28)]"
            aria-label={`Assigned topics for ${activeClass.className}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">
                  {activeClass.className} - {activeClass.subject}
                </p>
                <h4 className="mt-1 text-3xl font-semibold text-blue-950">
                  Assigned Topics Progress
                </h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveClassId("");
                  setExpandedTopicKey("");
                  setExpandedSubtopicKey("");
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Close
              </button>
            </div>

            <div className="space-y-3">
              {activeTopicRows.length > 0 ? (
                activeTopicRows.map((topicRow, index) => {
                  const topicId = `${topicRow.topic}-${index}`;
                  const isExpanded = expandedTopicKey === topicId;
                  const chapters = getChapterRows(
                    activeClass.className,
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
                          setExpandedTopicKey((prev) =>
                            prev === topicId ? "" : topicId,
                          )
                        }
                      >
                        <div className="flex items-center gap-3">
                          <StatusIcon />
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
                            aria-hidden="true"
                          >
                            {isExpanded ? "-" : "+"}
                          </span>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-blue-100 bg-blue-50 px-6 py-4">
                          {chapters.length > 0 ? (
                            <div className="space-y-3">
                              {chapters.map((chapter, chapterIndex) =>
                                (() => {
                                  const subtopicKey = `${topicId}::${chapterIndex}::${chapter}`;
                                  const isSubtopicExpanded =
                                    expandedSubtopicKey === subtopicKey;
                                  const subtopicFields = subtopicFieldsByKey[
                                    subtopicKey
                                  ] ?? {
                                    status: "",
                                    date: getTodayDateValue(),
                                    startDate: "",
                                    endDate: "",
                                  };
                                  const subtopicDateLabel =
                                    subtopicFields.startDate &&
                                    subtopicFields.endDate
                                      ? `${formatDateLabel(subtopicFields.startDate)} - ${formatDateLabel(subtopicFields.endDate)}`
                                      : subtopicFields.startDate
                                        ? formatDateLabel(
                                            subtopicFields.startDate,
                                          )
                                        : "";

                                  return (
                                    <div
                                      key={`${chapter}-${chapterIndex}`}
                                      className="rounded-md border border-blue-300 bg-blue-100/80 shadow-sm"
                                    >
                                      <button
                                        type="button"
                                        className="flex w-full items-center justify-between px-4 py-2.5 text-left"
                                        onClick={() => {
                                          const nextValue = isSubtopicExpanded
                                            ? ""
                                            : subtopicKey;
                                          setExpandedSubtopicKey(nextValue);
                                          if (!isSubtopicExpanded) {
                                            ensureSubtopicFields(subtopicKey);
                                          }
                                        }}
                                      >
                                        <div className="flex items-center gap-3">
                                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-blue-500 text-white">
                                            <svg
                                              className="h-3.5 w-3.5"
                                              viewBox="0 0 20 20"
                                              fill="none"
                                            >
                                              <rect
                                                x="5"
                                                y="9"
                                                width="10"
                                                height="7"
                                                rx="1.5"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                              />
                                              <path
                                                d="M7.5 9V7.4C7.5 6 8.6 5 10 5C11.4 5 12.5 6 12.5 7.4V9"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                              />
                                            </svg>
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
                                          <span
                                            className="text-lg font-semibold text-blue-700"
                                            aria-hidden="true"
                                          >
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
                                                onChange={(event) =>
                                                  updateSubtopicField(
                                                    subtopicKey,
                                                    "status",
                                                    event.target.value,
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
                                                  onChange={(event) =>
                                                    updateSubtopicField(
                                                      subtopicKey,
                                                      "date",
                                                      event.target.value,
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
                                })(),
                              )}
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
      )}
    </section>
  );
}

export default UpdateProgressSection;
