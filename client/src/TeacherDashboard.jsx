import { useEffect, useRef, useState } from "react";

import OverviewSection from "./components/teacher-dashboard/OverviewSection";
import TeacherSidebar from "./components/teacher-dashboard/TeacherSidebar";
import MyClassesSection from "./components/teacher-dashboard/MyClassesSection";
import AssignedTasksSection from "./components/teacher-dashboard/AssignedTasksSection";
import LeaveManagementSection from "./components/teacher-dashboard/LeaveManagementSection";
import AssignmentModal from "./components/teacher-dashboard/AssignmentModal";
import AttendanceModal from "./components/teacher-dashboard/AttendanceModal";
import HODDashboard from "./components/hod-dashboard/HODDashboard";
import {
  baseMenuItemClasses,
  calendarEvents,
  classes,
  createEmptyLessonPlanRow,
  lessonPlanColumns,
  myClassCards,
  plannerTopicsBySubject,
  termNames,
} from "./teacherDashboardData";
import { getHodPlannerForClass } from "./sharedPlannerStore";
import { subscribeToHodPlannerUpdates } from "./sharedPlannerStore";
import { saveTeacherSuggestionForClass } from "./sharedPlannerStore";
import { getTeacherSuggestionsForClass } from "./sharedPlannerStore";
import { subscribeToTeacherSuggestionUpdates } from "./sharedPlannerStore";
import { getAllLeaveApplications } from "./sharedPlannerStore";
import { subscribeToLeaveUpdates } from "./sharedPlannerStore";

function TeacherDashboard() {
  const currentTeacherName = "Ms. Johnson";
  const [role, setRole] = useState("teacher");
  const [activeMenu, setActiveMenu] = useState("overview");
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [curriculumByClass, setCurriculumByClass] = useState({});
  const [dragData, setDragData] = useState(null);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [lessonPlans, setLessonPlans] = useState({});
  const [activeLessonPlanKey, setActiveLessonPlanKey] = useState("");
  const [isLessonPlanOpen, setIsLessonPlanOpen] = useState(false);
  const [savedRowKey, setSavedRowKey] = useState("");
  const [showSuggestionSavedPopup, setShowSuggestionSavedPopup] =
    useState(false);
  const [showSuggestionMeetingAlert, setShowSuggestionMeetingAlert] =
    useState(false);
  const [meetingNotifications, setMeetingNotifications] = useState([]);

  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [selectedAssignmentClass, setSelectedAssignmentClass] = useState(null);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedAttendanceClass, setSelectedAttendanceClass] = useState(null);
  const [showLeaveManagementAlert, setShowLeaveManagementAlert] =
    useState(false);
  const suggestionTimeoutRef = useRef(null);

  const extractTopics = (plannerRecord) => {
    const sourceTopics = Array.isArray(plannerRecord?.topics)
      ? plannerRecord.topics
      : [plannerRecord?.topic];

    return sourceTopics
      .map((topic) => topic?.trim())
      .filter(Boolean)
      .filter(
        (topic, index, allTopics) =>
          allTopics.findIndex(
            (candidate) => candidate.toLowerCase() === topic.toLowerCase(),
          ) === index,
      );
  };

  const normalizeTopicKey = (topic = "") => topic.trim().toLowerCase();

  const getHodLessonPlanForTopic = (className, topic) => {
    const plannerRecord = getHodPlannerForClass(className);
    if (!plannerRecord) {
      return null;
    }

    const topicKey = normalizeTopicKey(topic);
    const byTopic = plannerRecord.lessonPlansByTopic?.[topicKey];
    if (byTopic) {
      return byTopic;
    }

    const singleTopic = plannerRecord.topic?.trim();
    if (singleTopic && normalizeTopicKey(singleTopic) === topicKey) {
      return plannerRecord;
    }

    return null;
  };

  const getTeacherSuggestionForTopic = (className, topic) => {
    const topicKey = normalizeTopicKey(topic);
    if (!topicKey) {
      return null;
    }

    return getTeacherSuggestionsForClass(className)[topicKey] ?? null;
  };

  const buildMeetingNotifications = () =>
    myClassCards.flatMap((card) => {
      const suggestions = getTeacherSuggestionsForClass(card.className);

      return Object.values(suggestions)
        .filter((suggestion) => suggestion?.meeting?.scheduledAt)
        .map((suggestion) => ({
          className: card.className,
          topic: suggestion.topic || "Teacher Suggestion",
          scheduledAt: suggestion.meeting.scheduledAt,
        }));
    });

  const mergeHodTopicsIntoBacklog = (planner, className) => {
    const hodTopics = extractTopics(getHodPlannerForClass(className));
    if (hodTopics.length === 0) {
      return planner;
    }

    const topicsToAdd = hodTopics.filter((hodTopic) => {
      const existsInTerms = Object.values(planner.terms).some((topics) =>
        topics.includes(hodTopic),
      );
      const existsInBacklog = planner.backlog.includes(hodTopic);
      return !existsInTerms && !existsInBacklog;
    });

    if (topicsToAdd.length === 0) {
      return planner;
    }

    return {
      ...planner,
      backlog: [...topicsToAdd, ...planner.backlog],
    };
  };

  useEffect(() => {
    const unsubscribe = subscribeToHodPlannerUpdates((classKey, planner) => {
      const topics = extractTopics(planner);
      if (topics.length === 0) {
        return;
      }

      setCurriculumByClass((prev) => {
        const matchingCard = myClassCards.find((card) =>
          card.className.toLowerCase().includes(classKey.replace("class-", "")),
        );

        const targetIds = myClassCards
          .filter((card) => {
            const normalizedCardKey = card.className
              .trim()
              .toLowerCase()
              .match(/class\s*(\d+)/)?.[1];

            return (
              normalizedCardKey && `class-${normalizedCardKey}` === classKey
            );
          })
          .map((card) => card.id);

        if (targetIds.length === 0 && !matchingCard) {
          return prev;
        }

        let didChange = false;
        const nextState = { ...prev };

        myClassCards.forEach((card) => {
          const normalizedCardKey = card.className
            .trim()
            .toLowerCase()
            .match(/class\s*(\d+)/)?.[1];

          if (!normalizedCardKey || `class-${normalizedCardKey}` !== classKey) {
            return;
          }

          const existingPlanner = nextState[card.id];
          if (!existingPlanner) {
            return;
          }

          const mergedPlanner = mergeHodTopicsIntoBacklog(
            existingPlanner,
            card.className,
          );
          if (mergedPlanner !== existingPlanner) {
            nextState[card.id] = mergedPlanner;
            didChange = true;
          }
        });

        return didChange ? nextState : prev;
      });
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToTeacherSuggestionUpdates(
      (classKey, topicKey, suggestion) => {
        setLessonPlans((prev) => {
          let didChange = false;
          const nextPlans = Object.fromEntries(
            Object.entries(prev).map(([key, plan]) => {
              const [classId, , topic = ""] = key.split("::");
              const classCard = myClassCards.find(
                (card) => card.id === classId,
              );

              if (!classCard) {
                return [key, plan];
              }

              const classMatch =
                classCard.className
                  .trim()
                  .toLowerCase()
                  .match(/class\s*(\d+)/)?.[1] ===
                classKey.replace("class-", "");
              const topicMatch = normalizeTopicKey(topic) === topicKey;

              if (!classMatch || !topicMatch) {
                return [key, plan];
              }

              didChange = true;
              return [
                key,
                {
                  ...plan,
                  suggestionReviewStatus: suggestion.status || "Pending review",
                },
              ];
            }),
          );

          return didChange ? nextPlans : prev;
        });

        // If a meeting is scheduled for any suggestion belonging to the
        // currently visible teacher classes, show an alert dot in the sidebar.
        const classHasMeeting = myClassCards.some((card) => {
          const normalizedCardKey = card.className
            .trim()
            .toLowerCase()
            .match(/class\s*(\d+)/)?.[1];

          return (
            normalizedCardKey &&
            `class-${normalizedCardKey}` === classKey &&
            Boolean(suggestion?.meeting?.scheduledAt)
          );
        });

        if (classHasMeeting) {
          setShowSuggestionMeetingAlert(true);
        }

        setMeetingNotifications(buildMeetingNotifications());
      },
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    // Initialize the meeting alert state by scanning stored suggestions
    const hasScheduled = myClassCards.some((card) => {
      const suggestions = getTeacherSuggestionsForClass(card.className);
      return Object.values(suggestions).some((s) =>
        Boolean(s.meeting?.scheduledAt),
      );
    });

    setShowSuggestionMeetingAlert(hasScheduled);
    setMeetingNotifications(buildMeetingNotifications());
  }, []);

  const createInitialPlanner = (card) => {
    const subject = card.subject;
    return mergeHodTopicsIntoBacklog(
      {
        status: "draft",
        year: "2026-2027",
        terms: Object.fromEntries(termNames.map((name) => [name, []])),
        backlog: [],
      },
      card.className,
    );
  };

  const createInitialLessonPlan = (classCard, termName, topic) => ({
    topic,
    term: termName,
    date: "",
    noOfClasses: "",
    grade: classCard.className,
    subject: classCard.subject,
    introduction: "",
    suggestions: "",
    rows: [createEmptyLessonPlanRow(), createEmptyLessonPlanRow()],
  });

  const selectedClass =
    myClassCards.find((item) => item.id === selectedClassId) ?? null;
  const selectedPlanner = selectedClassId
    ? curriculumByClass[selectedClassId]
    : null;
  const activeLessonPlan = activeLessonPlanKey
    ? lessonPlans[activeLessonPlanKey]
    : null;

  const openPlanner = (card) => {
    setSelectedClassId(card.id);
    setActiveMenu("classes");
    setIsPlannerOpen(true);
    setCurriculumByClass((prev) => {
      if (prev[card.id]) {
        const merged = mergeHodTopicsIntoBacklog(prev[card.id], card.className);
        if (merged === prev[card.id]) {
          return prev;
        }

        return {
          ...prev,
          [card.id]: merged,
        };
      }

      return {
        ...prev,
        [card.id]: createInitialPlanner(card),
      };
    });
  };

  const closePlanner = () => setIsPlannerOpen(false);

  const openLessonPlan = (termName, topic) => {
    if (!selectedClass) {
      return;
    }

    const key = `${selectedClass.id}::${termName}::${topic}`;
    const hodLessonPlan = getHodLessonPlanForTopic(
      selectedClass.className,
      topic,
    );
    const teacherSuggestion = getTeacherSuggestionForTopic(
      selectedClass.className,
      topic,
    );
    setActiveLessonPlanKey(key);
    setLessonPlans((prev) => {
      if (prev[key]) {
        return prev;
      }

      const plannerToShow = hodLessonPlan
        ? {
            topic: hodLessonPlan.topic?.trim() || topic,
            term: termName,
            date: hodLessonPlan.date ?? "",
            noOfClasses: hodLessonPlan.noOfClasses ?? "",
            grade: hodLessonPlan.grade ?? selectedClass.className,
            subject: hodLessonPlan.subject ?? selectedClass.subject,
            introduction: hodLessonPlan.introduction ?? "",
            suggestions: hodLessonPlan.suggestions ?? "",
            suggestionReviewStatus:
              teacherSuggestion?.status || "Pending review",
            rows:
              hodLessonPlan.rows?.length > 0
                ? hodLessonPlan.rows.map((row) => ({
                    ...createEmptyLessonPlanRow(),
                    ...row,
                  }))
                : [createEmptyLessonPlanRow(), createEmptyLessonPlanRow()],
          }
        : {
            ...createInitialLessonPlan(selectedClass, termName, topic),
            suggestionReviewStatus:
              teacherSuggestion?.status || "Pending review",
          };

      return {
        ...prev,
        [key]: plannerToShow,
      };
    });
    setIsLessonPlanOpen(true);
  };

  const closeLessonPlan = () => setIsLessonPlanOpen(false);

  const updateLessonPlan = (updater) => {
    if (!activeLessonPlanKey) {
      return;
    }

    setLessonPlans((prev) => {
      const existing = prev[activeLessonPlanKey];
      if (!existing) {
        return prev;
      }

      return {
        ...prev,
        [activeLessonPlanKey]: updater(existing),
      };
    });
  };

  const updateLessonPlanField = (field, value) => {
    updateLessonPlan((plan) => ({
      ...plan,
      [field]: value,
    }));
  };

  const updateLessonPlanRow = (rowIndex, field, value) => {
    updateLessonPlan((plan) => ({
      ...plan,
      rows: plan.rows.map((row, index) =>
        index === rowIndex ? { ...row, [field]: value } : row,
      ),
    }));
  };

  const addLessonPlanRow = () => {
    updateLessonPlan((plan) => ({
      ...plan,
      rows: [...plan.rows, createEmptyLessonPlanRow()],
    }));
  };

  const removeLessonPlanRow = (rowIndex) => {
    updateLessonPlan((plan) => {
      if (plan.rows.length === 1) {
        return plan;
      }

      return {
        ...plan,
        rows: plan.rows.filter((_, index) => index !== rowIndex),
      };
    });
  };

  const saveLessonPlanRow = (rowIndex) => {
    if (!activeLessonPlanKey) {
      return;
    }

    setSavedRowKey(`${activeLessonPlanKey}-${rowIndex}`);
  };

  const saveSuggestion = () => {
    if (!activeLessonPlan?.suggestions?.trim() || !selectedClass) {
      return;
    }

    saveTeacherSuggestionForClass(
      selectedClass.className,
      activeLessonPlan.topic,
      activeLessonPlan.suggestions,
    );

    setShowSuggestionSavedPopup(true);
    window.clearTimeout(suggestionTimeoutRef.current);
    suggestionTimeoutRef.current = window.setTimeout(() => {
      setShowSuggestionSavedPopup(false);
    }, 2500);
  };

  useEffect(
    () => () => {
      window.clearTimeout(suggestionTimeoutRef.current);
    },
    [],
  );

  useEffect(() => {
    const unsubscribe = subscribeToLeaveUpdates(() => {
      const leaves = getAllLeaveApplications();
      const hasLeaveAction = leaves.some(
        (leave) => leave.status === "Approved" || leave.status === "Rejected",
      );
      setShowLeaveManagementAlert(hasLeaveAction);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (activeMenu === "leaveManagement") {
      setShowLeaveManagementAlert(false);
    }
  }, [activeMenu]);

  const handleDragStart = (source, termName, topicIndex) => {
    setDragData({ source, termName, topicIndex });
  };

  const moveTopic = (target, targetTermName) => {
    if (!selectedClassId || !selectedPlanner || !dragData) {
      return;
    }

    const { source, termName, topicIndex } = dragData;

    setCurriculumByClass((prev) => {
      const planner = prev[selectedClassId];
      if (!planner) {
        return prev;
      }

      const nextPlanner = {
        ...planner,
        terms: Object.fromEntries(
          termNames.map((name) => [name, [...(planner.terms[name] ?? [])]]),
        ),
        backlog: [...planner.backlog],
      };

      let movedTopic = "";

      if (source === "backlog") {
        movedTopic = nextPlanner.backlog.splice(topicIndex, 1)[0];
      } else {
        movedTopic = nextPlanner.terms[termName].splice(topicIndex, 1)[0];
      }

      if (!movedTopic) {
        return prev;
      }

      if (target === "backlog") {
        nextPlanner.backlog.push(movedTopic);
      } else {
        nextPlanner.terms[targetTermName].push(movedTopic);
      }

      return {
        ...prev,
        [selectedClassId]: nextPlanner,
      };
    });

    setDragData(null);
  };

  const submitForApproval = () => {
    if (!selectedClassId || !selectedPlanner) {
      return;
    }

    setCurriculumByClass((prev) => ({
      ...prev,
      [selectedClassId]: {
        ...prev[selectedClassId],
        status: "pending",
      },
    }));
  };

  const approvePlanner = () => {
    if (!selectedClassId || !selectedPlanner) {
      return;
    }

    setCurriculumByClass((prev) => ({
      ...prev,
      [selectedClassId]: {
        ...prev[selectedClassId],
        status: "approved",
      },
    }));
  };

  return role === "hod" ? (
    <HODDashboard onChangeRole={setRole} />
  ) : (
    <div className="min-h-screen bg-[radial-gradient(circle_at_20%_10%,#fbe8d8_0%,transparent_35%),radial-gradient(circle_at_92%_88%,#d9eef6_0%,transparent_32%),#f4efe7] text-slate-800">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[325px_1fr]">
        <TeacherSidebar
          activeMenu={activeMenu}
          onChangeMenu={setActiveMenu}
          baseMenuItemClasses={baseMenuItemClasses}
          showLeaveManagementAlert={showLeaveManagementAlert}
          showSuggestionMeetingAlert={showSuggestionMeetingAlert}
        />

        <main className="p-4 sm:p-6 lg:p-8">
          <header className="rounded-2xl bg-linear-to-br from-[#fffaf3] to-[#fff4ea] p-6 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-[#d96c3f]">
                  Teacher Dashboard
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  Welcome back, {currentTeacherName}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                  Here is your class performance snapshot for today. Stay on top
                  of attendance, assignments, and student engagement at a
                  glance.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRole("hod")}
                className="rounded-xl bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white shadow-sm"
              >
                Switch to HOD View
              </button>
            </div>
          </header>

          {activeMenu === "overview" ? (
            <OverviewSection
              classes={classes}
              meetingNotifications={meetingNotifications}
            />
          ) : activeMenu === "leaveManagement" ? (
            <LeaveManagementSection teacherName={currentTeacherName} />
          ) : activeMenu === "assignedTasks" ? (
            <AssignedTasksSection teacherName={currentTeacherName} />
          ) : (
            <MyClassesSection
              myClassCards={myClassCards}
              curriculumByClass={curriculumByClass}
              selectedClass={selectedClass}
              selectedPlanner={selectedPlanner}
              isPlannerOpen={isPlannerOpen}
              termNames={termNames}
              calendarEvents={calendarEvents}
              onOpenPlanner={openPlanner}
              onClosePlanner={closePlanner}
              onMoveTopic={moveTopic}
              onSubmitForApproval={submitForApproval}
              onApprovePlanner={approvePlanner}
              onStartDrag={handleDragStart}
              onOpenLessonPlan={openLessonPlan}
              lessonPlanColumns={lessonPlanColumns}
              isLessonPlanOpen={isLessonPlanOpen}
              activeLessonPlan={activeLessonPlan}
              activeLessonPlanKey={activeLessonPlanKey}
              savedRowKey={savedRowKey}
              onCloseLessonPlan={closeLessonPlan}
              onUpdateLessonPlanField={updateLessonPlanField}
              onUpdateLessonPlanRow={updateLessonPlanRow}
              onAddLessonPlanRow={addLessonPlanRow}
              onRemoveLessonPlanRow={removeLessonPlanRow}
              onSaveLessonPlanRow={saveLessonPlanRow}
              onSaveSuggestion={saveSuggestion}
              onOpenAttendanceModal={(classItem) => {
                setSelectedAttendanceClass(classItem);
                setIsAttendanceModalOpen(true);
              }}
            />
          )}
        </main>
      </div>

      <AssignmentModal
        isOpen={isAssignmentModalOpen}
        selectedClass={selectedAssignmentClass}
        onClose={() => {
          setIsAssignmentModalOpen(false);
          setSelectedAssignmentClass(null);
        }}
        onSave={(assignmentData) => {
          console.log("Assignment saved:", assignmentData);
          setShowSuggestionSavedPopup(true);
          window.clearTimeout(suggestionTimeoutRef.current);
          suggestionTimeoutRef.current = window.setTimeout(() => {
            setShowSuggestionSavedPopup(false);
          }, 2500);
        }}
      />

      <AttendanceModal
        isOpen={isAttendanceModalOpen}
        selectedClass={selectedAttendanceClass}
        onClose={() => {
          setIsAttendanceModalOpen(false);
          setSelectedAttendanceClass(null);
        }}
        onSubmit={(attendanceData) => {
          console.log("Attendance submitted:", attendanceData);
          setShowSuggestionSavedPopup(true);
          window.clearTimeout(suggestionTimeoutRef.current);
          suggestionTimeoutRef.current = window.setTimeout(() => {
            setShowSuggestionSavedPopup(false);
          }, 2500);
        }}
      />

      {showSuggestionSavedPopup && (
        <div className="fixed inset-0 z-80 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-emerald-100 bg-white shadow-[0_28px_70px_rgba(15,23,42,0.28)]">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-emerald-500 via-emerald-400 to-teal-400" />
            <div className="px-8 py-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-100/70">
                <svg
                  className="h-8 w-8 text-emerald-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <p className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
                Suggestion saved successfully
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Your suggestion has been recorded and is ready for review.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeacherDashboard;
