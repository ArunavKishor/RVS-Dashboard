import { useEffect, useMemo, useState } from "react";
import { saveHodPlannerForClass } from "../../sharedPlannerStore";
import { getHodPlannerForClass } from "../../sharedPlannerStore";
import { getTeacherSuggestionsForClass } from "../../sharedPlannerStore";
import { scheduleTeacherSuggestionMeetingForClass } from "../../sharedPlannerStore";

const transientPlannerCache = {
  selectedClassName: "",
  lessonPlannerByClass: {},
  rowEditModeByClass: {},
  savedPlannerByClass: {},
  savedPlannerClassName: "",
};

function CurriculumSetupTab({ standards }) {
  const plannerColumns = [
    { key: "keyConcept", label: "Key Concepts/Subtopic" },
    { key: "learningOutcomes", label: "Learning Outcomes" },
    { key: "methodology", label: "Methodology/Pedagogy" },
    { key: "teachingAids", label: "Teaching Aids" },
    { key: "assignment", label: "Assignment" },
    { key: "reference", label: "Reference" },
    { key: "activity", label: "Activity" },
    { key: "assessmentCriteria", label: "Assessment Criteria" },
  ];

  const createEmptyRow = () => ({
    keyConcept: "",
    learningOutcomes: "",
    methodology: "",
    teachingAids: "",
    assignment: "",
    reference: "",
    activity: "",
    assessmentCriteria: "",
  });

  const createInitialPlanner = (className) => ({
    topic: "",
    term: "Unit Test 1",
    date: "",
    noOfClasses: "",
    grade: className,
    subject: "Science",
    introduction: "",
    suggestions: "",
    rows: [createEmptyRow()],
  });

  const clonePlanner = (planner) => JSON.parse(JSON.stringify(planner));
  const normalizeTopicKey = (topic = "") => topic.trim().toLowerCase();

  const classNames = useMemo(
    () => [...new Set(standards.map((item) => item.className))],
    [standards],
  );
  const [selectedClassName, setSelectedClassName] = useState(
    transientPlannerCache.selectedClassName || classNames[0] || "",
  );
  const [isLessonPlannerOpen, setIsLessonPlannerOpen] = useState(false);
  const [activePlannerClassName, setActivePlannerClassName] = useState("");
  const [activeSectionIndex, setActiveSectionIndex] = useState({});
  const [lessonPlannerByClass, setLessonPlannerByClass] = useState(
    transientPlannerCache.lessonPlannerByClass,
  );
  const [savedPlannerByClass, setSavedPlannerByClass] = useState(
    transientPlannerCache.savedPlannerByClass,
  );
  const [rowEditModeByClass, setRowEditModeByClass] = useState(
    transientPlannerCache.rowEditModeByClass,
  );
  const [savedPlannerClassName, setSavedPlannerClassName] = useState(
    transientPlannerCache.savedPlannerClassName,
  );
  const [pendingDeleteSectionIndex, setPendingDeleteSectionIndex] =
    useState(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [notificationClassName, setNotificationClassName] = useState("");
  const [, setSuggestionStatusTick] = useState(0);
  const [teacherSuggestionsByClass, setTeacherSuggestionsByClass] = useState(
    {},
  );
  const [meetingInputsByKey, setMeetingInputsByKey] = useState({});

  useEffect(() => {
    if (showSaveSuccess) {
      const timer = setTimeout(() => setShowSaveSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showSaveSuccess]);

  useEffect(() => {
    if (!selectedClassName && classNames.length > 0) {
      setSelectedClassName(classNames[0]);
    }
  }, [classNames, selectedClassName]);

  useEffect(() => {
    transientPlannerCache.selectedClassName = selectedClassName;
  }, [selectedClassName]);

  useEffect(() => {
    transientPlannerCache.lessonPlannerByClass = lessonPlannerByClass;
  }, [lessonPlannerByClass]);

  useEffect(() => {
    transientPlannerCache.savedPlannerByClass = savedPlannerByClass;
  }, [savedPlannerByClass]);

  useEffect(() => {
    transientPlannerCache.rowEditModeByClass = rowEditModeByClass;
  }, [rowEditModeByClass]);

  useEffect(() => {
    transientPlannerCache.savedPlannerClassName = savedPlannerClassName;
  }, [savedPlannerClassName]);

  const filteredStandards = useMemo(
    () =>
      standards.filter((item) =>
        selectedClassName ? item.className === selectedClassName : true,
      ),
    [selectedClassName, standards],
  );

  const loadTeacherSuggestionsForClass = (className) => {
    if (!className) {
      return;
    }

    setTeacherSuggestionsByClass((prev) => {
      if (prev[className] && Object.keys(prev[className]).length > 0) {
        return prev;
      }

      const nextSuggestions = getTeacherSuggestionsForClass(className);
      if (Object.keys(nextSuggestions).length === 0) {
        return prev;
      }

      return {
        ...prev,
        [className]: nextSuggestions,
      };
    });
  };

  useEffect(() => {
    if (activePlannerClassName) {
      loadTeacherSuggestionsForClass(activePlannerClassName);
    }
  }, [activePlannerClassName]);

  useEffect(() => {
    if (notificationClassName) {
      loadTeacherSuggestionsForClass(notificationClassName);
    }
  }, [notificationClassName]);

  const activeClassSuggestions = notificationClassName
    ? Object.values(
        teacherSuggestionsByClass[notificationClassName] ?? {},
      ).sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime(),
      )
    : [];

  const activeLessonPlanner = activePlannerClassName
    ? lessonPlannerByClass[activePlannerClassName]?.[
        activeSectionIndex[activePlannerClassName] ?? 0
      ]
    : null;

  const openLessonPlanner = (className) => {
    setSelectedClassName(className);
    setActivePlannerClassName(className);
    setActiveSectionIndex((prev) => ({
      ...prev,
      [className]: prev[className] ?? 0,
    }));
    setLessonPlannerByClass((prev) => ({
      ...prev,
      [className]: prev[className] ?? [createInitialPlanner(className)],
    }));
    loadTeacherSuggestionsForClass(className);
    setIsLessonPlannerOpen(true);
  };

  const closeLessonPlanner = () => setIsLessonPlannerOpen(false);

  const closeDeleteSectionDialog = () => setPendingDeleteSectionIndex(null);

  const saveLessonPlanner = () => {
    if (!activePlannerClassName) {
      return;
    }

    const sectionIndex = activeSectionIndex[activePlannerClassName] ?? 0;
    const plannerToSave =
      lessonPlannerByClass[activePlannerClassName]?.[sectionIndex];
    if (!plannerToSave) {
      return;
    }

    const existingPlanner = getHodPlannerForClass(activePlannerClassName);
    const existingTopics = Array.isArray(existingPlanner?.topics)
      ? existingPlanner.topics
      : [existingPlanner?.topic];
    const nextTopics = [...existingTopics, plannerToSave.topic]
      .map((topic) => topic?.trim())
      .filter(Boolean)
      .filter(
        (topic, index, allTopics) =>
          allTopics.findIndex(
            (candidate) => candidate.toLowerCase() === topic.toLowerCase(),
          ) === index,
      );
    const topicKey = normalizeTopicKey(plannerToSave.topic);
    const nextLessonPlansByTopic = {
      ...(existingPlanner?.lessonPlansByTopic ?? {}),
      ...(topicKey ? { [topicKey]: clonePlanner(plannerToSave) } : {}),
    };

    setSavedPlannerByClass((prev) => ({
      ...prev,
      [activePlannerClassName]: clonePlanner(plannerToSave),
    }));
    saveHodPlannerForClass(activePlannerClassName, {
      ...plannerToSave,
      topics: nextTopics,
      lessonPlansByTopic: nextLessonPlansByTopic,
      topic: plannerToSave.topic?.trim() || nextTopics[0] || "",
    });

    setSavedPlannerClassName(activePlannerClassName);
    setShowSaveSuccess(true);
  };

  const editSavedLessonPlanner = (className) => {
    const savedPlanner = savedPlannerByClass[className];
    if (!savedPlanner) {
      openLessonPlanner(className);
      return;
    }

    setSelectedClassName(className);
    setActivePlannerClassName(className);
    setActiveSectionIndex((prev) => ({
      ...prev,
      [className]: 0,
    }));
    setLessonPlannerByClass((prev) => ({
      ...prev,
      [className]: [clonePlanner(savedPlanner)],
    }));
    setRowEditModeByClass((prev) => ({
      ...prev,
      [`${className}-0`]: Object.fromEntries(
        savedPlanner.rows.map((_, index) => [index, true]),
      ),
    }));
    setIsLessonPlannerOpen(true);
  };

  const updatePlannerField = (field, value) => {
    if (!activePlannerClassName) {
      return;
    }

    const sectionIndex = activeSectionIndex[activePlannerClassName] ?? 0;
    setLessonPlannerByClass((prev) => ({
      ...prev,
      [activePlannerClassName]: prev[activePlannerClassName].map(
        (planner, index) =>
          index === sectionIndex ? { ...planner, [field]: value } : planner,
      ),
    }));
  };

  const updatePlannerRow = (rowIndex, field, value) => {
    if (!activePlannerClassName) {
      return;
    }

    const sectionIndex = activeSectionIndex[activePlannerClassName] ?? 0;
    setLessonPlannerByClass((prev) => ({
      ...prev,
      [activePlannerClassName]: prev[activePlannerClassName].map(
        (planner, index) =>
          index === sectionIndex
            ? {
                ...planner,
                rows: planner.rows.map((row, rowIdx) =>
                  rowIdx === rowIndex ? { ...row, [field]: value } : row,
                ),
              }
            : planner,
      ),
    }));
  };

  const addPlannerRow = () => {
    if (!activePlannerClassName) {
      return;
    }

    const sectionIndex = activeSectionIndex[activePlannerClassName] ?? 0;
    setLessonPlannerByClass((prev) => ({
      ...prev,
      [activePlannerClassName]: prev[activePlannerClassName].map(
        (planner, index) =>
          index === sectionIndex
            ? {
                ...planner,
                rows: [...planner.rows, createEmptyRow()],
              }
            : planner,
      ),
    }));
  };

  const removePlannerRow = (rowIndex) => {
    if (!activePlannerClassName) {
      return;
    }

    const sectionIndex = activeSectionIndex[activePlannerClassName] ?? 0;
    setLessonPlannerByClass((prev) => ({
      ...prev,
      [activePlannerClassName]: prev[activePlannerClassName].map(
        (planner, index) =>
          index === sectionIndex
            ? {
                ...planner,
                rows: planner.rows.filter((_, idx) => idx !== rowIndex),
              }
            : planner,
      ),
    }));

    setRowEditModeByClass((prev) => {
      const classRowModes =
        prev[`${activePlannerClassName}-${sectionIndex}`] ?? {};
      const reindexedModes = {};

      Object.entries(classRowModes).forEach(([indexText, isEditable]) => {
        const index = Number(indexText);

        if (index < rowIndex) {
          reindexedModes[index] = isEditable;
        }

        if (index > rowIndex) {
          reindexedModes[index - 1] = isEditable;
        }
      });

      return {
        ...prev,
        [`${activePlannerClassName}-${sectionIndex}`]: reindexedModes,
      };
    });
  };

  const savePlannerRow = (rowIndex) => {
    if (!activePlannerClassName) {
      return;
    }

    const sectionIndex = activeSectionIndex[activePlannerClassName] ?? 0;
    setRowEditModeByClass((prev) => ({
      ...prev,
      [`${activePlannerClassName}-${sectionIndex}`]: {
        ...(prev[`${activePlannerClassName}-${sectionIndex}`] ?? {}),
        [rowIndex]: false,
      },
    }));
  };

  const editPlannerRow = (rowIndex) => {
    if (!activePlannerClassName) {
      return;
    }

    const sectionIndex = activeSectionIndex[activePlannerClassName] ?? 0;
    setRowEditModeByClass((prev) => ({
      ...prev,
      [`${activePlannerClassName}-${sectionIndex}`]: {
        ...(prev[`${activePlannerClassName}-${sectionIndex}`] ?? {}),
        [rowIndex]: true,
      },
    }));
  };

  const addSection = () => {
    if (!activePlannerClassName) {
      return;
    }

    setLessonPlannerByClass((prev) => ({
      ...prev,
      [activePlannerClassName]: [
        ...prev[activePlannerClassName],
        createInitialPlanner(activePlannerClassName),
      ],
    }));

    const newSectionIndex =
      lessonPlannerByClass[activePlannerClassName]?.length ?? 0;
    setActiveSectionIndex((prev) => ({
      ...prev,
      [activePlannerClassName]: newSectionIndex,
    }));
  };

  const openDeleteSectionDialog = (sectionIndex) => {
    setPendingDeleteSectionIndex(sectionIndex);
  };

  const deleteSection = (sectionIndex) => {
    if (!activePlannerClassName) {
      return;
    }

    setLessonPlannerByClass((prev) => {
      const nextSections = (prev[activePlannerClassName] ?? []).filter(
        (_, index) => index !== sectionIndex,
      );

      return {
        ...prev,
        [activePlannerClassName]:
          nextSections.length > 0
            ? nextSections
            : [createInitialPlanner(activePlannerClassName)],
      };
    });

    setRowEditModeByClass((prev) => {
      const nextRowModes = {};

      Object.entries(prev).forEach(([key, value]) => {
        if (!key.startsWith(`${activePlannerClassName}-`)) {
          nextRowModes[key] = value;
        }
      });

      return nextRowModes;
    });

    setActiveSectionIndex((prev) => {
      const currentIndex = prev[activePlannerClassName] ?? 0;
      const nextIndex =
        sectionIndex < currentIndex
          ? currentIndex - 1
          : sectionIndex === currentIndex
            ? Math.max(0, currentIndex - 1)
            : currentIndex;

      return {
        ...prev,
        [activePlannerClassName]: nextIndex,
      };
    });

    closeDeleteSectionDialog();
  };

  const isRowComplete = (row) =>
    plannerColumns.every((column) => row[column.key].trim());

  const canAddPlannerRow = Boolean(
    activeLessonPlanner?.rows.length &&
    isRowComplete(
      activeLessonPlanner.rows[activeLessonPlanner.rows.length - 1],
    ),
  );

  const isSectionEmpty = (planner) => {
    return (
      !planner.topic.trim() &&
      !planner.date &&
      !planner.noOfClasses.trim() &&
      !planner.introduction.trim() &&
      !planner.rows.some((row) => Object.values(row).some((val) => val.trim()))
    );
  };

  const renderPlannerSection = (section, sectionIndex) => {
    const plannerSectionKey = `${activePlannerClassName}-${sectionIndex}`;
    const isEmpty = isSectionEmpty(section);
    const isActiveSection =
      (activeSectionIndex[activePlannerClassName] ?? 0) === sectionIndex;
    const topicKey = normalizeTopicKey(section.topic);
    const teacherSuggestion =
      topicKey && activePlannerClassName
        ? (teacherSuggestionsByClass[activePlannerClassName]?.[topicKey] ??
          null)
        : null;

    return (
      <div
        key={`section-content-${sectionIndex}`}
        className="rounded-xl border-2 border-slate-300 bg-slate-50 p-4"
        onFocusCapture={() => {
          setActiveSectionIndex((prev) => ({
            ...prev,
            [activePlannerClassName]: sectionIndex,
          }));
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-2 border-b pb-3">
          <h3 className="text-sm font-semibold text-slate-700">
            Section {sectionIndex + 1}
          </h3>
          {sectionIndex > 0 && isEmpty && (
            <button
              type="button"
              onClick={() => openDeleteSectionDialog(sectionIndex)}
              className="rounded-md bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-200"
            >
              Delete Section
            </button>
          )}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
            <label className="text-xs font-semibold text-slate-600">
              Topic
              <input
                type="text"
                value={section.topic}
                onChange={(event) =>
                  updatePlannerField("topic", event.target.value)
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-700"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Date
              <input
                type="date"
                value={section.date}
                onChange={(event) =>
                  updatePlannerField("date", event.target.value)
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-700"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              No. of Classes
              <input
                type="text"
                value={section.noOfClasses}
                onChange={(event) =>
                  updatePlannerField("noOfClasses", event.target.value)
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-700"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Grade
              <input
                type="text"
                value={section.grade}
                onChange={(event) =>
                  updatePlannerField("grade", event.target.value)
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-700"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Subject
              <input
                type="text"
                value={section.subject}
                onChange={(event) =>
                  updatePlannerField("subject", event.target.value)
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm font-normal text-slate-700"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-slate-600">
            Introduction
            <textarea
              value={section.introduction}
              onChange={(event) =>
                updatePlannerField("introduction", event.target.value)
              }
              rows={3}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-700"
            />
          </label>

          {teacherSuggestion && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Teacher Suggestion
                </p>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    teacherSuggestion.status === "accepted"
                      ? "bg-emerald-100 text-emerald-700"
                      : teacherSuggestion.status === "rejected"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {teacherSuggestion.status === "accepted"
                    ? "Accepted"
                    : teacherSuggestion.status === "rejected"
                      ? "Rejected"
                      : "Pending"}
                </span>
              </div>

              <p className="mt-2 rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm text-slate-800">
                {teacherSuggestion.suggestion}
              </p>

              {teacherSuggestion.meeting?.scheduledAt ? (
                <p className="mt-3 text-sm text-slate-700">
                  Meeting scheduled on{" "}
                  <span className="font-semibold">
                    {new Date(
                      teacherSuggestion.meeting.scheduledAt,
                    ).toLocaleString()}
                  </span>
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="date"
                    value={meetingInputsByKey[plannerSectionKey]?.date || ""}
                    onChange={(e) =>
                      setMeetingInputsByKey((prev) => ({
                        ...prev,
                        [plannerSectionKey]: {
                          ...(prev[plannerSectionKey] || {}),
                          date: e.target.value,
                        },
                      }))
                    }
                    className="rounded-md border border-slate-300 px-2 py-1 text-sm"
                  />
                  <input
                    type="time"
                    value={meetingInputsByKey[plannerSectionKey]?.time || ""}
                    onChange={(e) =>
                      setMeetingInputsByKey((prev) => ({
                        ...prev,
                        [plannerSectionKey]: {
                          ...(prev[plannerSectionKey] || {}),
                          time: e.target.value,
                        },
                      }))
                    }
                    className="rounded-md border border-slate-300 px-2 py-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const inputs =
                        meetingInputsByKey[plannerSectionKey] || {};
                      if (!inputs.date || !inputs.time || !section.topic) {
                        return;
                      }
                      const iso = new Date(
                        `${inputs.date}T${inputs.time}`,
                      ).toISOString();
                      scheduleTeacherSuggestionMeetingForClass(
                        activePlannerClassName,
                        section.topic,
                        iso,
                      );
                      setMeetingInputsByKey((prev) => ({
                        ...prev,
                        [plannerSectionKey]: { date: "", time: "" },
                      }));
                    }}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white"
                  >
                    Schedule Meeting
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-300 table-fixed border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  {plannerColumns.map((column) => (
                    <th
                      key={column.key}
                      className="border border-slate-200 px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-600"
                    >
                      {column.label}
                    </th>
                  ))}
                  <th className="w-20 border border-slate-200 px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    Row
                  </th>
                </tr>
              </thead>
              <tbody>
                {section.rows.map((row, rowIndex) => {
                  const hasRowData = plannerColumns.some((column) =>
                    row[column.key].trim(),
                  );
                  const isRowComplete = plannerColumns.every((column) =>
                    row[column.key].trim(),
                  );
                  const isRowEditable = hasRowData
                    ? (rowEditModeByClass[plannerSectionKey]?.[rowIndex] ??
                      true)
                    : true;
                  const isRowSaved = hasRowData && !isRowEditable;

                  return (
                    <tr key={`section-${sectionIndex}-row-${rowIndex}`}>
                      {plannerColumns.map((column) => (
                        <td
                          key={`${column.key}-${rowIndex}`}
                          className="border border-slate-200 p-1.5 align-top"
                        >
                          <textarea
                            value={row[column.key]}
                            onChange={(event) =>
                              updatePlannerRow(
                                rowIndex,
                                column.key,
                                event.target.value,
                              )
                            }
                            rows={2}
                            readOnly={!isRowEditable}
                            className="w-full resize-y rounded-md border border-slate-200 px-2 py-1.5 text-xs text-slate-700 outline-none ring-0 focus:border-emerald-400"
                          />
                        </td>
                      ))}
                      <td className="border border-slate-200 p-1.5 align-top">
                        {hasRowData ? (
                          <div className="space-y-1.5">
                            <button
                              type="button"
                              onClick={() => editPlannerRow(rowIndex)}
                              className={`w-full rounded-md px-2 py-1 text-xs font-semibold ${
                                isRowSaved
                                  ? "bg-blue-600 text-white"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => savePlannerRow(rowIndex)}
                              disabled={!isRowEditable || !isRowComplete}
                              className="w-full rounded-md bg-emerald-600 px-2 py-1 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => removePlannerRow(rowIndex)}
                            className="w-full rounded-md bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-700"
                          >
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {isActiveSection && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={addPlannerRow}
                disabled={!canAddPlannerRow}
                className="rounded-lg bg-[#183f46] px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                + Add Row
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white/95 p-6 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16a34a]">
              Central Definition Layer
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
              Science Curriculum Setup
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
              Define standardized learning outcomes, assessment criteria, and
              references for Science only. Teachers will use these fields as
              locked standards in lesson plans.
            </p>
          </div>
          <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Locked Standards
          </div>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-slate-700">
            Assigned Classes
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {classNames.map((className) => {
              const isSelected = className === selectedClassName;
              const classSuggestions = getTeacherSuggestionsForClass(className);
              const hasTeacherSuggestion =
                Object.keys(classSuggestions).length > 0;
              return (
                <article
                  key={className}
                  className={`relative rounded-xl border px-4 py-3 text-left transition ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-50 shadow-[0_8px_20px_rgba(16,185,129,0.20)]"
                      : "border-slate-200 bg-white hover:border-emerald-300"
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`Notifications for ${className}`}
                    onClick={() => {
                      loadTeacherSuggestionsForClass(className);
                      setNotificationClassName(className);
                    }}
                    className={`absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full border ${
                      hasTeacherSuggestion
                        ? "border-blue-200 bg-blue-50 text-blue-600"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M15 17h5l-1.405-1.405A2.03 2.03 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                      />
                    </svg>
                    {hasTeacherSuggestion && (
                      <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-rose-500" />
                    )}
                  </button>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Class Card
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-800">
                    {className}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Science Curriculum
                  </p>
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => openLessonPlanner(className)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                        isSelected
                          ? "bg-emerald-600 text-white"
                          : "bg-[#183f46] text-white"
                      }`}
                    >
                      Manage Curriculum
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {notificationClassName && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-slate-900/40 p-4"
          onClick={() => setNotificationClassName("")}
        >
          <section
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-[0_20px_50px_rgba(15,23,42,0.35)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-lg font-semibold text-slate-800">
                Notifications - {notificationClassName}
              </h4>
              <button
                type="button"
                onClick={() => setNotificationClassName("")}
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {activeClassSuggestions.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                  No notifications for this class.
                </p>
              ) : (
                activeClassSuggestions.map((item, index) => (
                  <article
                    key={`${item.topic}-${index}`}
                    className="rounded-xl border border-blue-100 bg-blue-50/60 p-3"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                      {item.topic || "General"}
                    </p>
                    <p className="mt-1 text-sm text-slate-800">
                      {item.suggestion}
                    </p>
                    {item.createdAt && (
                      <p className="mt-2 text-xs text-slate-500">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    )}
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {isLessonPlannerOpen && activeLessonPlanner && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/45 p-3 sm:p-6"
          onClick={closeLessonPlanner}
        >
          <section
            className="max-h-[94vh] w-full max-w-7xl overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_24px_56px_rgba(15,23,42,0.35)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="rounded-xl bg-linear-to-r from-emerald-600 to-emerald-500 px-4 py-3 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.15em]">
                Lesson Planner
              </p>
              <h4 className="mt-1 text-lg font-bold">
                {activePlannerClassName} - Science
              </h4>
              <p className="mt-1 text-xs font-medium text-emerald-100">
                Editable only by HOD
              </p>
              {savedPlannerClassName === activePlannerClassName && (
                <p className="mt-1 text-xs font-semibold text-white">Saved</p>
              )}
            </div>

            <div className="mt-4 space-y-4">
              {lessonPlannerByClass[activePlannerClassName]?.[0] &&
                renderPlannerSection(
                  lessonPlannerByClass[activePlannerClassName][0],
                  0,
                )}

              {lessonPlannerByClass[activePlannerClassName]
                ?.slice(1)
                .map((section, index) =>
                  renderPlannerSection(section, index + 1),
                )}
            </div>

            <div className="mt-5 mb-4">
              <button
                type="button"
                onClick={addSection}
                className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition"
              >
                + Add Section
              </button>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t pt-4">
              <button
                type="button"
                onClick={saveLessonPlanner}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  saveLessonPlanner();
                  closeLessonPlanner();
                }}
                className="rounded-lg bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Save and Submit
              </button>
            </div>

            {pendingDeleteSectionIndex !== null && (
              <div className="fixed inset-0 z-70 flex items-center justify-center bg-slate-900/50 p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-[0_20px_50px_rgba(15,23,42,0.35)]">
                  <h5 className="text-lg font-semibold text-slate-800">
                    Delete Section
                  </h5>
                  <p className="mt-2 text-sm text-slate-600">
                    Are you sure you want to delete Section{" "}
                    {pendingDeleteSectionIndex + 1}? This action cannot be
                    undone.
                  </p>
                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={closeDeleteSectionDialog}
                      className="rounded-lg bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSection(pendingDeleteSectionIndex)}
                      className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {showSaveSuccess && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-slate-900/30 p-3 sm:p-6">
          <div className="rounded-2xl bg-white p-8 shadow-[0_20px_50px_rgba(15,23,42,0.35)]">
            <div className="flex flex-col items-center gap-4">
              <div className="rounded-full bg-emerald-100 p-3">
                <svg
                  className="h-8 w-8 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <p className="text-lg font-semibold text-slate-800">
                Data Saved Successfully
              </p>
              <p className="text-sm text-slate-600 text-center">
                Your lesson plan has been saved.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default CurriculumSetupTab;
