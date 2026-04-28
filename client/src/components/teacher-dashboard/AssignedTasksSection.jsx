import { useEffect, useMemo, useState } from "react";
import {
  getAssignedTasksForTeacher,
  updateAssignedTask,
  subscribeToAssignedTaskUpdates,
} from "../../sharedPlannerStore";

function AssignedTasksSection({ teacherName }) {
  const [assignedTasks, setAssignedTasks] = useState(
    getAssignedTasksForTeacher(teacherName),
  );
  const [now, setNow] = useState(Date.now());
  const [requirementsByTaskId, setRequirementsByTaskId] = useState({});

  useEffect(() => {
    const unsubscribe = subscribeToAssignedTaskUpdates(() => {
      setAssignedTasks(getAssignedTasksForTeacher(teacherName));
    });

    return unsubscribe;
  }, [teacherName]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const formatCountdown = (deadline) => {
    if (!deadline) {
      return "Deadline not set";
    }

    const distance = new Date(deadline).getTime() - now;
    if (Number.isNaN(distance)) {
      return "Deadline not set";
    }

    if (distance <= 0) {
      return "Time expired";
    }

    const totalSeconds = Math.floor(distance / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  };

  const canSubmitRequirements = (task) => {
    if (!task?.assignedAt) {
      return false;
    }

    const deadline =
      new Date(task.assignedAt).getTime() + 5 * 24 * 60 * 60 * 1000;
    return Date.now() <= deadline;
  };

  const shouldShowRequirementCountdown = (task) => {
    if (!task?.endDate) {
      return false;
    }

    const eventEnd = new Date(task.endDate);
    if (Number.isNaN(eventEnd.getTime())) {
      return false;
    }

    eventEnd.setHours(23, 59, 59, 999);
    return eventEnd.getTime() - now > 6 * 24 * 60 * 60 * 1000;
  };

  const handleRequirementChange = (taskId, value) => {
    setRequirementsByTaskId((prev) => ({
      ...prev,
      [taskId]: value,
    }));
  };

  const submitRequirements = (task) => {
    const text = requirementsByTaskId[task.id]?.trim();
    if (!text || !canSubmitRequirements(task)) {
      return;
    }

    updateAssignedTask(task.id, {
      requirements: text,
      requirementsSubmittedAt: new Date().toISOString(),
    });

    setRequirementsByTaskId((prev) => ({
      ...prev,
      [task.id]: "",
    }));
  };

  const markTaskAsAcknoledged = (task) => {
    if (task?.acknowledgedAt) {
      return;
    }

    updateAssignedTask(task.id, {
      acknowledgedAt: new Date().toISOString(),
    });
  };

  const markTaskAsCompleted = (task) => {
    if (task?.completedAt) {
      return;
    }

    updateAssignedTask(task.id, {
      completedAt: new Date().toISOString(),
    });
  };

  const sortedTasks = useMemo(
    () =>
      [...assignedTasks].sort((a, b) => {
        const aEnd = new Date(a.endDate || "").getTime();
        const bEnd = new Date(b.endDate || "").getTime();

        // Tasks without a valid end date go to the bottom.
        const safeAEnd = Number.isNaN(aEnd) ? Number.POSITIVE_INFINITY : aEnd;
        const safeBEnd = Number.isNaN(bEnd) ? Number.POSITIVE_INFINITY : bEnd;

        if (safeAEnd !== safeBEnd) {
          return safeAEnd - safeBEnd;
        }

        return new Date(b.assignedAt || 0) - new Date(a.assignedAt || 0);
      }),
    [assignedTasks],
  );

  return (
    <section className="mt-6 space-y-5" aria-label="Assigned tasks">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(17,45,52,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#d96c3f]">
              Teacher Tasks
            </p>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Assigned Tasks
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Tasks assigned to {teacherName} by the HOD appear here.
            </p>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            {assignedTasks.length} task{assignedTasks.length === 1 ? "" : "s"}
          </span>
        </div>

        {assignedTasks.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No tasks assigned yet.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              When the HOD assigns a task to you, it will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4">
            {sortedTasks.map((task) => {
              const countdown = formatCountdown(
                task.assignedAt
                  ? new Date(
                      new Date(task.assignedAt).getTime() +
                        5 * 24 * 60 * 60 * 1000,
                    ).toISOString()
                  : null,
              );
              const alreadySubmitted = Boolean(task.requirements?.trim());
              const requirementText =
                requirementsByTaskId[task.id] ?? task.requirements ?? "";
              const canEditRequirement =
                canSubmitRequirements(task) && !alreadySubmitted;
              const canSubmit =
                canEditRequirement && requirementText.trim().length > 0;
              const showRequirementCountdown =
                shouldShowRequirementCountdown(task);
              const isAcknoledged = Boolean(task.acknowledgedAt);
              const isCompleted = Boolean(task.completedAt);

              return (
                <article
                  key={task.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <h4 className="text-lg font-semibold text-slate-900">
                    {task.title}
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-700">
                    <p>
                      Teacher:{" "}
                      <span className="font-medium">{task.teacherName}</span>
                    </p>
                    <p>
                      Class:{" "}
                      <span className="font-medium">{task.className}</span>
                    </p>
                  </div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <p className="rounded-xl bg-white px-3 py-2 text-sm text-slate-700">
                      Start Date:{" "}
                      <span className="font-medium">{task.startDate}</span>
                    </p>
                    <p className="rounded-xl bg-white px-3 py-2 text-sm text-slate-700">
                      End Date:{" "}
                      <span className="font-medium">{task.endDate}</span>
                    </p>
                  </div>
                  {task.notes ? (
                    <p className="mt-3 rounded-xl bg-white px-3 py-2 text-sm leading-6 text-slate-600">
                      {task.notes}
                    </p>
                  ) : null}
                  {showRequirementCountdown ? (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                      Requirement window closes in{" "}
                      <span className="font-semibold">{countdown}</span>
                    </div>
                  ) : null}
                  <label className="mt-3 block space-y-2">
                    <span className="text-sm font-semibold text-slate-700">
                      Requirements / Permission Request
                    </span>
                    <textarea
                      value={requirementText}
                      onChange={(event) =>
                        handleRequirementChange(task.id, event.target.value)
                      }
                      rows={3}
                      disabled={!canEditRequirement}
                      placeholder={
                        alreadySubmitted
                          ? "Submitted"
                          : "List requirements or request permission for this task"
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-[#183f46] transition placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                  </label>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => submitRequirements(task)}
                      disabled={!canSubmit}
                      className="rounded-xl bg-[#183f46] px-4 py-2 text-sm font-semibold text-white transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Submit Requirements
                    </button>
                    <button
                      type="button"
                      onClick={() => markTaskAsAcknoledged(task)}
                      disabled={isAcknoledged}
                      className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 transition enabled:hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Acknoledged
                    </button>
                    <button
                      type="button"
                      onClick={() => markTaskAsCompleted(task)}
                      disabled={isCompleted}
                      className="rounded-xl border border-emerald-700 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 transition enabled:hover:bg-emerald-700 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Completed
                    </button>
                    {alreadySubmitted ? (
                      <span className="text-sm font-semibold text-emerald-700">
                        Submitted on{" "}
                        {new Date(
                          task.requirementsSubmittedAt,
                        ).toLocaleDateString()}
                      </span>
                    ) : null}
                    {isAcknoledged ? (
                      <span className="text-sm font-semibold text-sky-700">
                        Acknoledged on{" "}
                        {new Date(task.acknowledgedAt).toLocaleDateString()}
                      </span>
                    ) : null}
                    {isCompleted ? (
                      <span className="text-sm font-semibold text-emerald-700">
                        Completed on{" "}
                        {new Date(task.completedAt).toLocaleDateString()}
                      </span>
                    ) : null}
                    {!canEditRequirement && !alreadySubmitted ? (
                      <span className="text-sm font-semibold text-rose-700">
                        Submission closed after 5 days
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    Assigned on {task.assignedOn}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default AssignedTasksSection;
