function OverviewSection({ classes }) {
  const todaysSchedule = [
    {
      time: "08:30 AM",
      subject: "Assembly & Class Mentoring",
      room: "School Hall",
      tag: "Morning",
    },
    {
      time: "09:10 AM",
      subject: "Class 7A - Science",
      room: "Room 204",
      tag: "Period 1",
    },
    {
      time: "10:05 AM",
      subject: "Class 8B - Science Lab",
      room: "Lab 2",
      tag: "Period 2",
    },
    {
      time: "11:15 AM",
      subject: "Staff Coordination",
      room: "Conference Room",
      tag: "Meeting",
    },
  ];

  const pendingTasks = [
    "Review lesson plans for Class 7A and Class 8B.",
    "Approve submitted curriculum updates.",
    "Check attendance entries for the first half of the day.",
    "Upload marksheet notes for the science assessment.",
  ];

  const upcomingEvents = [
    { date: "25 Apr", title: "Science Club Activity", note: "After school" },
    { date: "28 Apr", title: "Unit Test Review", note: "Classes 7A and 8B" },
    { date: "02 May", title: "Parent-Teacher Meet", note: "Audit Hall" },
  ];

  const recentAnnouncements = [
    {
      title: "New timetable released",
      detail: "Updated period swaps are now visible for all science classes.",
    },
    {
      title: "Lab safety reminder",
      detail: "All practical sessions must begin with equipment checks.",
    },
    {
      title: "Submission deadline",
      detail: "Annual lesson planning review closes this Friday at 4:00 PM.",
    },
  ];

  return (
    <section className="mt-5 space-y-6" aria-label="Overview dashboard">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <article className="rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_12px_30px_rgba(17,45,52,0.08)]">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-lg font-bold text-slate-900">
              Today&apos;s Schedule
            </h4>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              4 items
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {todaysSchedule.map((item) => (
              <div
                key={`${item.time}-${item.subject}`}
                className="flex items-start justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-blue-700">
                    {item.time}
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {item.subject}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{item.room}</p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_12px_30px_rgba(17,45,52,0.08)]">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-lg font-bold text-slate-900">Pending Task</h4>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              {pendingTasks.length} pending
            </span>
          </div>
          <ul className="mt-4 space-y-3">
            {pendingTasks.map((task, index) => (
              <li
                key={task}
                className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-white px-4 py-3"
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <p className="text-sm leading-6 text-slate-700">{task}</p>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_12px_30px_rgba(17,45,52,0.08)]">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-lg font-bold text-slate-900">
              Upcoming Events
            </h4>
            <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
              School calendar
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {upcomingEvents.map((event) => (
              <div
                key={`${event.date}-${event.title}`}
                className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-blue-700">
                    {event.date}
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {event.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{event.note}</p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
                  Event
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_12px_30px_rgba(17,45,52,0.08)]">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-lg font-bold text-slate-900">
              Recent Announcement
            </h4>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Latest
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {recentAnnouncements.map((announcement) => (
              <div
                key={announcement.title}
                className="rounded-2xl border border-blue-100 bg-blue-50/40 px-4 py-3"
              >
                <p className="font-semibold text-slate-900">
                  {announcement.title}
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {announcement.detail}
                </p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_12px_30px_rgba(17,45,52,0.08)]">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-lg font-bold text-slate-900">
              Class Performance
            </h4>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              Live progress
            </span>
          </div>

          <div className="mt-4 grid gap-3">
            {classes.map((classroom) => (
              <div
                className="rounded-2xl border border-blue-100 bg-white px-4 py-4"
                key={classroom.name}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h5 className="font-semibold text-slate-900">
                      {classroom.name}
                    </h5>
                    <p className="mt-1 text-sm text-slate-600">
                      {classroom.students} students · {classroom.room}
                    </p>
                  </div>
                  <strong className="text-sm font-bold text-blue-700">
                    {classroom.progress}%
                  </strong>
                </div>
                <div
                  className="mt-3 h-2.5 overflow-hidden rounded-full bg-blue-100"
                  role="progressbar"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={classroom.progress}
                >
                  <div
                    className="h-full bg-linear-to-r from-blue-600 to-sky-400"
                    style={{ width: `${classroom.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

export default OverviewSection;
