import { useMemo, useState, useEffect } from "react";
import {
  getAllAssignedTasks,
  getTeacherSuggestionsForClass,
} from "../../sharedPlannerStore";
import { hodStandards } from "../../hodDashboardData";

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

  const [leaveItems, setLeaveItems] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("teacherLeaves_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        const leavesLeftRaw = (() => {
          try {
            const v = localStorage.getItem("teacherLeavesLeft");
            return v ? JSON.parse(v) : {};
          } catch (e) {
            return {};
          }
        })();

        const mapped = parsed.map((lv) => ({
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
          // keep raw data reference for approve calculations
          _raw: lv,
          leavesLeft: leavesLeftRaw[lv.teacher] ?? 12,
        }));

        setLeaveItems(mapped);
      } else {
        setLeaveItems([]);
      }
    } catch (e) {
      console.error("Failed to load leave items", e);
      setLeaveItems([]);
    }
  }, []);

  const persistLeaves = (updated) => {
    try {
      // updated may be either raw leave array or mapped items array
      // normalize to raw leaves before persisting, merging any status changes
      const raw = updated.map((it) => {
        if (it._raw) {
          return {
            ...it._raw,
            status: it.status ?? it._raw.status,
            approvedAt: it.approvedAt ?? it._raw.approvedAt,
            rejectedAt: it.rejectedAt ?? it._raw.rejectedAt,
          };
        }
        return it;
      });

      localStorage.setItem("teacherLeaves_v1", JSON.stringify(raw));

      // re-map for UI
      const mapped = raw.map((lv) => ({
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
      }));

      setLeaveItems(mapped);
    } catch (e) {
      console.error("Failed to persist leave items", e);
    }
  };

  const approveLeave = (id) => {
    try {
      // update the raw leaves and persist
      const raw = leaveItems.map((it) => (it._raw ? it._raw : it));
      const updatedRaw = raw.map((lv) =>
        lv.id === id
          ? { ...lv, status: "Approved", approvedAt: Date.now() }
          : lv,
      );
      persistLeaves(updatedRaw);

      // find approved raw leave to calculate days
      const approved = updatedRaw.find((l) => l.id === id);
      if (approved) {
        let daysRequested = 1;
        if (approved.isHalfDay) daysRequested = 0.5;
        else {
          const d1 = new Date(approved.from);
          const d2 = new Date(approved.to);
          const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
          daysRequested = diff + 1;
        }

        try {
          const rawMap = (() => {
            try {
              const v = localStorage.getItem("teacherLeavesLeft");
              return v ? JSON.parse(v) : {};
            } catch (e) {
              return {};
            }
          })();

          const prevLeft = rawMap[approved.teacher] ?? 12;
          const newLeft = Math.max(
            0,
            Math.round((prevLeft - daysRequested) * 10) / 10,
          );
          rawMap[approved.teacher] = newLeft;
          localStorage.setItem("teacherLeavesLeft", JSON.stringify(rawMap));
        } catch (e) {
          console.error("Failed to update teacherLeavesLeft", e);
        }
      }
    } catch (e) {
      console.error("Failed to approve leave", e);
    }
  };

  const rejectLeave = (id) => {
    try {
      const updated = leaveItems.map((lv) =>
        lv.id === id
          ? { ...lv, status: "Rejected", rejectedAt: Date.now() }
          : lv,
      );
      persistLeaves(updated);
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
          {(onlySection && sections.find((s) => s.key === onlySection)
            ? sections.filter((s) => s.key === onlySection)
            : sections
          ).map((section) => (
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

              {section.items.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm text-slate-500">
                  {section.emptyText}
                </p>
              ) : (
                <div className="mt-4 space-y-3">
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
                                    {item._raw.attachments.map((a, idx) => (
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
                                    ))}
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
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ApprovalsTab;
