import { useMemo, useState, useEffect } from "react";
import {
  getAllAssignedTasks,
  getTeacherSuggestionsForClass,
} from "../../sharedPlannerStore";
import {
  getAllLeaveApplications,
  getAllTeacherLeaveBalances,
  setTeacherLeaveBalance,
  subscribeToLeaveUpdates,
  subscribeToTeacherLeaveBalanceUpdates,
  updateLeaveApplication,
} from "../../sharedPlannerStore";
import { hodStandards } from "../../hodDashboardData";

const buildLeaveItems = (applications, balances = {}) =>
  applications.map((lv) => ({
    id: lv.id,
    className: "-",
    subject: "Leave",
    teacher: lv.teacher || "Teacher",
    topic: lv.isHalfDay
      ? `Half day (${lv.from})`
      : `Leave (${lv.from} → ${lv.to})`,
    detail: lv.reason || "(no reason provided)",
    status: lv.status || "Pending",
    destinationTab: null,
    badge: "Leave",
    _raw: lv,
    leavesLeft: balances[lv.teacher] ?? 12,
  }));

function ApprovalsTab({ approvals, onNavigateToTab, onlySection = null }) {
  const assignedTasks = getAllAssignedTasks();

  const lessonPlanSuggestions = useMemo(() => {
    return hodStandards.flatMap((standard) => {
      const classSuggestions = getTeacherSuggestionsForClass(
        standard.className,
      );

      return Object.values(classSuggestions)
        .filter((suggestion) => {
          const normalizedStatus = (suggestion.status || "Pending review")
            .toLowerCase()
            .trim();

          return (
            normalizedStatus.includes("pending") ||
            normalizedStatus.includes("new")
          );
        })
        .map((suggestion) => ({
          id: `${standard.className}-${suggestion.topic}`,
          className: standard.className,
          subject: standard.subject,
          teacher: suggestion.teacher ?? "Teacher",
          topic: suggestion.topic,
          detail: suggestion.suggestion,
          status: suggestion.status ? suggestion.status : "Pending review",
          destinationTab: "curriculum",
          badge: "Lesson planner suggestion",
        }));
    });
  }, []);

  const assignedTaskItems = useMemo(
    () =>
      assignedTasks.map((task) => ({
        id: task.id,
        className: task.className,
        subject: "Assignment",
        teacher: task.teacherName,
        topic: task.title,
        detail: task.notes || "Assigned task ready for review",
        status: task.completedAt
          ? "Completed"
          : task.acknowledgedAt
            ? "Acknowledged"
            : "Open",
        destinationTab: "task-management",
        badge: "Assignment",
      })),
    [assignedTasks],
  );

  const taskRequirementItems = useMemo(
    () =>
      assignedTasks
        .filter((task) => task.requirements?.trim())
        .map((task) => ({
          id: `${task.id}-requirement`,
          className: task.className,
          subject: "Task requirement",
          teacher: task.teacherName,
          topic: task.title,
          detail: task.requirements,
          status: task.requirementsSubmittedAt
            ? "Submitted"
            : "Pending submission",
          destinationTab: "task-management",
          badge: "Teacher requirement",
        })),
    [assignedTasks],
  );

  const curriculumApprovalItems = useMemo(
    () =>
      approvals.map((approval) => ({
        id: `${approval.className}-${approval.subject}-${approval.topic}`,
        className: approval.className,
        subject: approval.subject,
        teacher: approval.teacher,
        topic: approval.topic,
        detail: `Curriculum standard for ${approval.className}`,
        status: approval.status,
        destinationTab: "curriculum",
        badge: "Curriculum standard",
      })),
    [approvals],
  );

  const [leaveItems, setLeaveItems] = useState(() =>
    buildLeaveItems(getAllLeaveApplications(), getAllTeacherLeaveBalances()),
  );
  const [leavesLeftMap, setLeavesLeftMap] = useState(() =>
    getAllTeacherLeaveBalances(),
  );
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const leaveDateMap = useMemo(() => {
    const map = {};
    try {
      leaveItems.forEach((it) => {
        const raw = it._raw || it;
        if (!raw || !raw.from || raw.status !== "Approved") return;

        const start = new Date(raw.from);
        const end = new Date(raw.to || raw.from);

        for (
          let d = new Date(
            start.getFullYear(),
            start.getMonth(),
            start.getDate(),
          );
          d <= end;
          d.setDate(d.getDate() + 1)
        ) {
          const key = d.toISOString().slice(0, 10);
          map[key] = map[key] || [];
          map[key].push({
            teacher: raw.teacher || it.teacher,
            status: raw.status,
          });
        }
      });
    } catch (e) {
      // ignore
    }
    return map;
  }, [leaveItems]);

  const prevMonth = () =>
    setCalendarMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  const nextMonth = () =>
    setCalendarMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));

  const calendarGrid = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const first = new Date(year, month, 1);
    const startDay = first.getDay();
    const start = new Date(year, month, 1 - startDay);
    const grid = [];
    for (let week = 0; week < 6; week++) {
      const row = [];
      for (let d = 0; d < 7; d++) {
        const cur = new Date(start);
        cur.setDate(start.getDate() + week * 7 + d);
        row.push(cur);
      }
      grid.push(row);
    }
    return grid;
  }, [calendarMonth]);

  const CalendarCard = (
    <div className="rounded-xl border border-slate-200 bg-white p-3 max-w-xs mx-auto">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">Leave calendar</div>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="text-xs text-slate-600">
            Prev
          </button>
          <div className="text-sm font-medium">
            {calendarMonth.toLocaleString(undefined, { month: "long" })}{" "}
            {calendarMonth.getFullYear()}
          </div>
          <button onClick={nextMonth} className="text-xs text-slate-600">
            Next
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-[10px] text-slate-600">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="text-center font-semibold">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1">
        {calendarGrid.flat().map((dt) => {
          const key = dt.toISOString().slice(0, 10);
          const inMonth = dt.getMonth() === calendarMonth.getMonth();
          const entries = leaveDateMap[key] || [];
          return (
            <div
              key={key}
              title={
                entries.length
                  ? entries.map((e) => `${e.teacher} — ${e.status}`).join("\n")
                  : ""
              }
              className={`h-8 rounded-md border p-1 text-[10px] ${inMonth ? "bg-white" : "bg-slate-50 text-slate-400"} ${entries.length ? "bg-yellow-300 border-yellow-500 ring-1 ring-yellow-400 shadow-sm" : ""}`}
            >
              <div className="text-right pr-1 text-[11px]">{dt.getDate()}</div>
              {entries.length > 0 && (
                <div className="mt-0.5 text-[10px] font-semibold text-yellow-900">
                  {entries.length} leave
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  useEffect(() => {
    const unsubscribeLeaves = subscribeToLeaveUpdates((updatedLeaves) => {
      setLeaveItems(
        buildLeaveItems(updatedLeaves, getAllTeacherLeaveBalances()),
      );
    });

    const unsubscribeBalances = subscribeToTeacherLeaveBalanceUpdates(
      (updatedBalances) => {
        setLeavesLeftMap(updatedBalances);
        setLeaveItems((prev) =>
          prev.map((item) => ({
            ...item,
            leavesLeft: updatedBalances[item.teacher] ?? 12,
          })),
        );
      },
    );

    return () => {
      unsubscribeLeaves();
      unsubscribeBalances();
    };
  }, []);

  const approveLeave = (id) => {
    try {
      const approved = leaveItems.find((item) => item.id === id)?._raw;
      if (!approved) {
        return;
      }

      updateLeaveApplication(id, {
        status: "Approved",
        approvedAt: Date.now(),
      });

      let daysRequested = 1;
      if (approved.isHalfDay) daysRequested = 0.5;
      else {
        const d1 = new Date(approved.from);
        const d2 = new Date(approved.to);
        const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
        daysRequested = diff + 1;
      }

      const prevLeft = leavesLeftMap[approved.teacher] ?? 12;
      const newLeft = Math.max(
        0,
        Math.round((prevLeft - daysRequested) * 10) / 10,
      );
      setTeacherLeaveBalance(approved.teacher, newLeft);
    } catch (e) {
      console.error("Failed to approve leave", e);
    }
  };

  const rejectLeave = (id) => {
    try {
      updateLeaveApplication(id, {
        status: "Rejected",
        rejectedAt: Date.now(),
      });
    } catch (e) {
      console.error("Failed to reject leave", e);
    }
  };

  const sections = [
    {
      key: "leaves",
      title: "Leave approvals",
      description: "Pending teacher leave applications for HOD review.",
      items: leaveItems,
      emptyText: "No leave applications available.",
    },
    {
      key: "curriculum",
      title: "Curriculum standards approvals",
      description:
        "Review standards, learning outcomes, and teacher curriculum entries.",
      items: curriculumApprovalItems,
      emptyText: "No curriculum approvals available.",
    },
    {
      key: "assignment",
      title: "Assignment approvals",
      description:
        "Open assignment items to review the relevant task-management page.",
      items: assignedTaskItems,
      emptyText: "No assignments available.",
    },
    {
      key: "requirements",
      title: "Assigned task requirements",
      description:
        "Teacher-submitted requirements are grouped here for quick review.",
      items: taskRequirementItems,
      emptyText: "No submitted requirements yet.",
    },
    {
      key: "suggestions",
      title: "Lesson planner suggestions",
      description:
        "Teacher suggestions from lesson planners can be reviewed from this section.",
      items: lessonPlanSuggestions,
      emptyText: "No lesson-plan suggestions available.",
    },
  ];

  const visibleSections = onlySection
    ? sections.filter((section) => section.key === onlySection)
    : sections.filter((section) => section.key !== "leaves");

  const handleOpenTarget = (tabId) => {
    if (!onNavigateToTab) {
      return;
    }

    onNavigateToTab(tabId);
  };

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
          Review curriculum approvals, assignments, submitted task requirements,
          and lesson-plan suggestions from one place.
        </p>

        <div className="mt-5 space-y-5">
          {visibleSections.map((section) => (
            <article
              key={section.key}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {section.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {section.description}
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
                  {section.items.length} item
                  {section.items.length === 1 ? "" : "s"}
                </span>
              </div>

              {/* leave calendar will be rendered alongside leave items below */}

              {section.items.length === 0 ? (
                section.key === "leaves" ? (
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>{CalendarCard}</div>
                    <div className="mt-0 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm text-slate-500">
                      {section.emptyText}
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm text-slate-500">
                    {section.emptyText}
                  </p>
                )
              ) : (
                <div className="mt-4">
                  {section.key === "leaves" ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>{CalendarCard}</div>
                      <div className="space-y-3">
                        {section.items.map((item) => (
                          <article
                            key={item.id}
                            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="space-y-1">
                                <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                                  {item.badge}
                                </span>
                                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                                  <span>{item.className}</span>
                                  <span>•</span>
                                  <span>{item.subject}</span>
                                  <span>•</span>
                                  <span>{item.teacher}</span>
                                </div>
                              </div>

                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "Approved" || item.status === "Completed" || item.status === "Acknowledged" ? "bg-emerald-100 text-emerald-700" : item.status === "Rejected" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}
                              >
                                {item.status}
                              </span>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-slate-900">
                                  Topic:
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenTarget(item.destinationTab)
                                    }
                                    className="ml-2 text-left text-blue-700 underline decoration-blue-300 decoration-2 underline-offset-4 transition hover:text-blue-900"
                                  >
                                    {item.topic}
                                  </button>
                                </p>

                                <p className="mt-1 max-w-4xl text-sm leading-6 text-slate-600">
                                  {item.detail}
                                </p>

                                {item.badge === "Leave" && item._raw && (
                                  <div className="mt-2 text-sm text-slate-600">
                                    <div>
                                      Applied by:{" "}
                                      <span className="font-medium">
                                        {item.teacher}
                                      </span>
                                    </div>
                                    <div>
                                      Applied at:{" "}
                                      <span className="font-medium">
                                        {item._raw.appliedAt
                                          ? new Date(
                                              item._raw.appliedAt,
                                            ).toLocaleString()
                                          : "-"}
                                      </span>
                                    </div>
                                    <div>
                                      Leaves left:{" "}
                                      <span className="font-semibold">
                                        {item.leavesLeft}
                                      </span>
                                    </div>

                                    {item._raw.attachments?.length > 0 && (
                                      <details className="mt-2 text-sm">
                                        <summary className="cursor-pointer text-slate-600">
                                          View attachments (
                                          {item._raw.attachments.length})
                                        </summary>
                                        <ul className="mt-2 space-y-1 text-xs">
                                          {item._raw.attachments.map(
                                            (a, idx) => (
                                              <li key={idx}>
                                                <a
                                                  href={a.data}
                                                  target="_blank"
                                                  rel="noreferrer noopener"
                                                  className="text-emerald-700"
                                                >
                                                  {a.name}
                                                </a>
                                              </li>
                                            ),
                                          )}
                                        </ul>
                                      </details>
                                    )}
                                  </div>
                                )}
                              </div>

                              {item.badge === "Leave" ? (
                                <div className="flex gap-2">
                                  {item.status !== "Approved" && (
                                    <button
                                      type="button"
                                      onClick={() => approveLeave(item.id)}
                                      className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
                                    >
                                      Approve
                                    </button>
                                  )}

                                  {item.status !== "Rejected" && (
                                    <button
                                      type="button"
                                      onClick={() => rejectLeave(item.id)}
                                      className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white"
                                    >
                                      Reject
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenTarget(item.destinationTab)
                                  }
                                  className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                                >
                                  Open{" "}
                                  {item.destinationTab === "task-management"
                                    ? "Task Management"
                                    : "Curriculum"}
                                </button>
                              )}
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {section.items.map((item) => (
                        <article
                          key={item.id}
                          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                        >
                          {/* reuse existing rendering for non-leave items */}
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                                {item.badge}
                              </span>
                              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                                <span>{item.className}</span>
                                <span>•</span>
                                <span>{item.subject}</span>
                                <span>•</span>
                                <span>{item.teacher}</span>
                              </div>
                            </div>

                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "Approved" || item.status === "Completed" || item.status === "Acknowledged" ? "bg-emerald-100 text-emerald-700" : item.status === "Rejected" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}
                            >
                              {item.status}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                Topic:
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenTarget(item.destinationTab)
                                  }
                                  className="ml-2 text-left text-blue-700 underline decoration-blue-300 decoration-2 underline-offset-4 transition hover:text-blue-900"
                                >
                                  {item.topic}
                                </button>
                              </p>

                              <p className="mt-1 max-w-4xl text-sm leading-6 text-slate-600">
                                {item.detail}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleOpenTarget(item.destinationTab)
                              }
                              className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                            >
                              Open{" "}
                              {item.destinationTab === "task-management"
                                ? "Task Management"
                                : "Curriculum"}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ApprovalsTab;
