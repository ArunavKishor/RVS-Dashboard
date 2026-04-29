function OverviewSection({ classes, meetingNotifications = [] }) {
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

  const highlightedMeetings = meetingNotifications.map((meeting, index) => ({
    time: new Date(meeting.scheduledAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    subject: `${meeting.className} - ${meeting.topic}`,
    room: "Meeting reminder",
    tag: "HOD Meeting",
    highlight: true,
    key: `${meeting.className}-${meeting.topic}-${index}`,
  }));

  const scheduleItems = [...highlightedMeetings, ...todaysSchedule];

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
              {scheduleItems.length} items
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {scheduleItems.map((item) => (
              <div
                key={item.key ?? `${item.time}-${item.subject}`}
                className={`flex items-start justify-between gap-4 rounded-2xl border px-4 py-3 ${
                  item.highlight
                    ? "border-amber-200 bg-amber-50/90 shadow-[0_10px_24px_rgba(245,158,11,0.12)] ring-1 ring-amber-100"
                    : "border-blue-100 bg-blue-50/60"
                }`}
              >
                <div>
                  <p
                    className={`text-sm font-semibold ${item.highlight ? "text-amber-700" : "text-blue-700"}`}
                  >
                    {item.time}
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {item.subject}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{item.room}</p>
                </div>
                <span
                  className={`rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm ${item.highlight ? "text-amber-700" : "text-blue-700"}`}
                >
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

          <div className="mt-4 rounded-2xl border border-blue-100 bg-white p-4">
            <div className="grid grid-cols-[34px_1fr] gap-3">
              <div className="flex h-56 flex-col justify-between text-[11px] font-semibold text-slate-500">
                <span>100%</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>0%</span>
              </div>

              <div className="relative h-56">
                <div className="absolute inset-0 flex flex-col justify-between">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <span
                      key={line}
                      className="h-px w-full border-t border-dashed border-blue-100"
                    />
                  ))}
                </div>

                <div className="relative z-10 flex h-full items-end justify-around gap-2 px-1 pb-1">
                  {classes.map((classroom) => (
                    <div
                      key={classroom.name}
                      className="flex w-full max-w-28 flex-col items-center gap-2"
                    >
                      <strong className="text-xs font-bold text-blue-700">
                        {classroom.progress}%
                      </strong>
                      <div className="flex h-40 w-full items-end justify-center">
                        <div
                          className="w-5 rounded-t-lg bg-linear-to-t from-blue-600 to-sky-400 shadow-[0_8px_16px_rgba(37,99,235,0.25)]"
                          style={{
                            height: `${Math.max(classroom.progress, 6)}%`,
                          }}
                          role="img"
                          aria-label={`${classroom.name} performance ${classroom.progress}%`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {classes.map((classroom) => (
                <div
                  key={`${classroom.name}-label`}
                  className="rounded-lg bg-slate-50 px-2 py-2 text-center"
                >
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {classroom.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {classroom.students} students · {classroom.room}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export default OverviewSection;
