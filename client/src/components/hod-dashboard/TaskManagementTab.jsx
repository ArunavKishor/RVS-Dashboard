import { useEffect, useMemo, useState } from "react";
import {
  getAllAssignedTasks,
  saveAssignedTask,
  subscribeToAssignedTaskUpdates,
} from "../../sharedPlannerStore";

function TaskManagementTab({ classNames, teacherNames }) {
  const [selectedClassName, setSelectedClassName] = useState("");
  const [selectedTeacherName, setSelectedTeacherName] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [taskNotes, setTaskNotes] = useState("");
  const [assignedTasks, setAssignedTasks] = useState(getAllAssignedTasks());

  useEffect(() => {
    const unsubscribe = subscribeToAssignedTaskUpdates((tasks) => {
      setAssignedTasks(tasks);
    });

    return unsubscribe;
  }, []);

  const canAssign = useMemo(
    () =>
      Boolean(
        selectedClassName &&
        selectedTeacherName &&
        taskTitle.trim().length > 0 &&
        startDate &&
        endDate,
      ),
    [selectedClassName, selectedTeacherName, taskTitle, startDate, endDate],
  );

  const assignTask = () => {
    if (!canAssign) {
      return;
    }

    const newTask = {
      id: `${Date.now()}-${taskTitle.trim().toLowerCase()}`,
      className: selectedClassName,
      teacherName: selectedTeacherName,
      title: taskTitle.trim(),
      assignedAt: new Date().toISOString(),
      startDate,
      endDate,
      notes: taskNotes.trim(),
      assignedOn: new Date().toLocaleDateString(),
    };

    saveAssignedTask(newTask);
    setTaskTitle("");
    setStartDate("");
    setEndDate("");
    setTaskNotes("");
  };

  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white/95 p-6 shadow-[0_12px_30px_rgba(17,45,52,0.12)]">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16a34a]">
          Task Allocation
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
          Task management
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
          Assign tasks to teachers by selecting the class name and teacher name.
          Every new task appears in the assignment list for quick review.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
              Task Management
            </h3>

            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-1">
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Class Name
                </span>
                <select
                  value={selectedClassName}
                  onChange={(event) => setSelectedClassName(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-[#183f46] transition focus:ring-2"
                >
                  <option value="" disabled>
                    Select class name
                  </option>
                  {classNames.map((className) => (
                    <option key={className} value={className}>
                      {className}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Teacher Name
                </span>
                <select
                  value={selectedTeacherName}
                  onChange={(event) =>
                    setSelectedTeacherName(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-[#183f46] transition focus:ring-2"
                >
                  <option value="" disabled>
                    Select teacher name
                  </option>
                  {teacherNames.map((teacherName) => (
                    <option key={teacherName} value={teacherName}>
                      {teacherName}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-4 grid gap-4">
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Task Title
                </span>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(event) => setTaskTitle(event.target.value)}
                  placeholder="Enter task title"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-[#183f46] transition placeholder:text-slate-400 focus:ring-2"
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Start Date
                  </span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-[#183f46] transition focus:ring-2"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                    End Date
                  </span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-[#183f46] transition focus:ring-2"
                  />
                </label>
              </div>

              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Notes (Optional)
                </span>
                <textarea
                  value={taskNotes}
                  onChange={(event) => setTaskNotes(event.target.value)}
                  rows={3}
                  placeholder="Add instructions, resources, or due notes"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-[#183f46] transition placeholder:text-slate-400 focus:ring-2"
                />
              </label>

              <div>
                <button
                  type="button"
                  onClick={assignTask}
                  disabled={!canAssign}
                  className="rounded-xl bg-[#183f46] px-4 py-2.5 text-sm font-semibold text-white transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Assign Task
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
              Assigned Tasks
            </h3>

            {assignedTasks.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">
                No tasks assigned yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {assignedTasks.map((task) => (
                  <li
                    key={task.id}
                    className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700"
                  >
                    <p className="font-semibold text-slate-800">{task.title}</p>
                    <div className="flex justify-between">
                      <div>
                        <p className="mt-1">
                          Teacher:{" "}
                          <span className="font-medium">
                            {task.teacherName}
                          </span>
                        </p>
                        <p className="mt-1">
                          Class:{" "}
                          <span className="font-medium">{task.className}</span>
                        </p>
                      </div>
                      <div>
                        <p>
                          Start Date:{" "}
                          <span className="font-medium">{task.startDate}</span>
                        </p>
                        <p>
                          End Date:{" "}
                          <span className="font-medium">{task.endDate}</span>
                        </p>
                      </div>
                    </div>
                    <p className="text-slate-600">{task.notes}</p>
                    {task.requirements?.trim() ? (
                      <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                          Teacher Requirement
                        </p>
                        <p className="mt-1 text-sm text-slate-700">
                          {task.requirements}
                        </p>
                        {task.requirementsSubmittedAt ? (
                          <p className="mt-1 text-xs font-semibold text-amber-700">
                            Submitted on{" "}
                            {new Date(
                              task.requirementsSubmittedAt,
                            ).toLocaleDateString()}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                    <p className="mt-1 text-xs text-slate-500">
                      Assigned on {task.assignedOn}
                    </p>
                    {task.acknowledgedAt ? (
                      <p className="mt-1 text-xs font-semibold text-amber-700">
                        Acknoledged on{" "}
                        {new Date(task.acknowledgedAt).toLocaleDateString()}
                      </p>
                    ) : null}
                    {task.completedAt ? (
                      <p className="mt-1 text-xs font-semibold text-emerald-700">
                        Completed on{" "}
                        {new Date(task.completedAt).toLocaleDateString()}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default TaskManagementTab;
