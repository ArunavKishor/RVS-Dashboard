import { useEffect, useMemo, useState } from "react";

const ATTENDANCE_STUDENTS_BY_CLASS = {
  "7A-math": [
    { id: "7A-1", name: "Adarsh Dubey", rollNo: "7A701" },
    { id: "7A-2", name: "Adarsh Raj", rollNo: "7A702" },
    { id: "7A-3", name: "Aditya Kumar", rollNo: "7A703" },
    { id: "7A-4", name: "Aman Kumar Tiwari", rollNo: "7A704" },
    { id: "7A-5", name: "Amrit Raj", rollNo: "7A705" },
    { id: "7A-6", name: "Anjali Jain", rollNo: "7A706" },
  ],
  "8B-sci": [
    { id: "8B-1", name: "Bhavya Sharma", rollNo: "8B801" },
    { id: "8B-2", name: "Devika Nair", rollNo: "8B802" },
    { id: "8B-3", name: "Farhan Ali", rollNo: "8B803" },
    { id: "8B-4", name: "Harsh Vardhan", rollNo: "8B804" },
    { id: "8B-5", name: "Ishita Verma", rollNo: "8B805" },
    { id: "8B-6", name: "Karan Mehta", rollNo: "8B806" },
  ],
  "9C-eng": [
    { id: "9C-1", name: "Lakshya Singh", rollNo: "9C901" },
    { id: "9C-2", name: "Megha Patel", rollNo: "9C902" },
    { id: "9C-3", name: "Naman Gupta", rollNo: "9C903" },
    { id: "9C-4", name: "Prisha Rao", rollNo: "9C904" },
    { id: "9C-5", name: "Rajat Kumar", rollNo: "9C905" },
    { id: "9C-6", name: "Sana Sheikh", rollNo: "9C906" },
  ],
  "10A-sst": [
    { id: "10A-1", name: "Tanvi Das", rollNo: "10A1001" },
    { id: "10A-2", name: "Uday Pratap", rollNo: "10A1002" },
    { id: "10A-3", name: "Vaishnavi Iyer", rollNo: "10A1003" },
    { id: "10A-4", name: "Yash Malhotra", rollNo: "10A1004" },
    { id: "10A-5", name: "Zara Khan", rollNo: "10A1005" },
    { id: "10A-6", name: "Aarav Sharma", rollNo: "10A1006" },
  ],
};

const formatDateForInput = () => {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const year = today.getFullYear();
  return `${year}-${month}-${day}`;
};

const formatDateForDisplay = (value) => {
  if (!value) {
    return "";
  }

  const [year, month, day] = value.split("-");
  if (!year || !month || !day) {
    return value;
  }

  return `${day}-${month}-${year}`;
};

function AttendanceModal({ isOpen, selectedClass, onClose, onSubmit }) {
  const [students, setStudents] = useState([]);
  const [remark, setRemark] = useState("");
  const [remarkError, setRemarkError] = useState("");
  const [attendanceError, setAttendanceError] = useState("");
  const [date, setDate] = useState(formatDateForInput());

  useEffect(() => {
    if (!selectedClass) {
      return;
    }

    const baseStudents =
      ATTENDANCE_STUDENTS_BY_CLASS[selectedClass.id] ??
      ATTENDANCE_STUDENTS_BY_CLASS["7A-math"];

    setStudents(baseStudents.map((student) => ({ ...student, status: null })));
    setRemark("");
    setRemarkError("");
    setAttendanceError("");
    setDate(formatDateForInput());
  }, [selectedClass]);

  const stats = useMemo(() => {
    const present = students.filter((student) => student.status === "P").length;
    const absent = students.filter((student) => student.status === "A").length;
    const unmarked = students.length - present - absent;
    return { present, absent, unmarked };
  }, [students]);

  if (!isOpen || !selectedClass) {
    return null;
  }

  const markStudent = (studentId, status) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === studentId ? { ...student, status } : student,
      ),
    );
  };

  const clearAllMarks = () => {
    setStudents((prev) =>
      prev.map((student) => ({
        ...student,
        status: null,
      })),
    );
  };

  const submitAttendance = () => {
    const trimmedRemark = remark.trim();
    const hasAnyMarkedStudent = students.some((student) => student.status);

    if (!trimmedRemark) {
      setRemarkError("Remark is required before submitting attendance.");
      return;
    }

    if (!hasAnyMarkedStudent) {
      setAttendanceError(
        "Mark at least one student as Absent or Present before submitting.",
      );
      return;
    }

    setAttendanceError("");

    onSubmit({
      className: selectedClass.className,
      subject: selectedClass.subject,
      date: formatDateForDisplay(date),
      remark: trimmedRemark,
      students,
      stats,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center bg-blue-950/25 p-2 sm:p-4"
      onClick={onClose}
    >
      <section
        className="h-[92vh] w-full max-w-screen-2xl overflow-hidden rounded-xl border border-blue-200 bg-white text-slate-900 shadow-[0_24px_60px_rgba(30,64,175,0.24)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-blue-200 bg-blue-700 px-4 py-3">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Attendance - {selectedClass.className}
            </h3>
            <p className="text-xs text-blue-100">{selectedClass.subject}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-blue-200/70 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-600"
          >
            Close
          </button>
        </header>

        <div className="grid h-[calc(92vh-60px)] grid-cols-1 lg:grid-cols-[1fr_0.95fr]">
          <div className="border-r border-blue-200">
            <div className="flex items-center justify-between border-b border-blue-200 px-4 py-3">
              <h4 className="text-3xl font-semibold tracking-tight text-blue-900">
                Select Students
              </h4>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearAllMarks}
                  className="rounded-md border border-blue-400 bg-white px-4 py-1.5 text-lg font-semibold text-blue-700 hover:bg-blue-50"
                >
                  Clear
                </button>
                <span className="rounded-md border border-red-500 bg-red-50 px-3 py-1.5 text-2xl font-bold text-red-700">
                  A
                </span>
                <span className="rounded-md border border-emerald-500 bg-emerald-50 px-3 py-1.5 text-2xl font-bold text-emerald-700">
                  P
                </span>
              </div>
            </div>

            <div className="h-[calc(92vh-124px)] overflow-y-auto p-3">
              <div className="space-y-3">
                {students.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between rounded-lg border border-blue-200 bg-white px-4 py-3"
                  >
                    <p className="text-[34px] font-medium leading-tight text-slate-800">
                      {student.name} - {student.rollNo}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => markStudent(student.id, "A")}
                        className={`rounded-md border px-3 py-1.5 text-2xl font-bold ${
                          student.status === "A"
                            ? "border-red-600 bg-red-600 text-white"
                            : "border-red-500 text-red-700 hover:bg-red-50"
                        }`}
                      >
                        A
                      </button>
                      <button
                        type="button"
                        onClick={() => markStudent(student.id, "P")}
                        className={`rounded-md border px-3 py-1.5 text-2xl font-bold ${
                          student.status === "P"
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-emerald-500 text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        P
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="bg-blue-50/50 px-4 py-4">
            <h4 className="text-3xl font-semibold text-blue-900">
              Attendance Stats
            </h4>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-white px-3 py-2">
                <span className="text-2xl font-semibold text-blue-900">
                  Present
                </span>
                <span className="rounded-md bg-emerald-600 px-3 py-1 text-3xl font-bold text-white">
                  {stats.present}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-white px-3 py-2">
                <span className="text-2xl font-semibold text-blue-900">
                  Absent
                </span>
                <span className="rounded-md bg-red-600 px-3 py-1 text-3xl font-bold text-white">
                  {stats.absent}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-white px-3 py-2">
                <span className="text-2xl font-semibold text-blue-900">
                  Unmarked
                </span>
                <span className="rounded-md bg-sky-500 px-3 py-1 text-3xl font-bold text-white">
                  {stats.unmarked}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <label className="block">
                <span className="text-3xl font-semibold text-blue-900">
                  Remark
                </span>
                <input
                  type="text"
                  value={remark}
                  onChange={(event) => {
                    setRemark(event.target.value);
                    if (remarkError) {
                      setRemarkError("");
                    }
                  }}
                  placeholder="Enter remark"
                  className="mt-2 w-full rounded-md border border-blue-200 bg-white px-3 py-2 text-2xl text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500"
                />
                {remarkError && (
                  <p className="mt-2 text-sm font-medium text-red-600">
                    {remarkError}
                  </p>
                )}
              </label>

              {attendanceError && (
                <p className="text-sm font-semibold text-red-600">
                  {attendanceError}
                </p>
              )}

              <label className="block">
                <span className="text-3xl font-semibold text-blue-900">
                  Date
                </span>
                <div className="relative mt-2">
                  <input
                    id="attendance-date"
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="no-native-date-picker w-full rounded-md border border-blue-200 bg-white px-3 py-2 pr-12 text-2xl text-slate-800 outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById("attendance-date");
                      input?.showPicker?.();
                      input?.focus();
                    }}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-blue-700"
                    aria-label="Open calendar"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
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
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={submitAttendance}
                className="rounded-md bg-blue-600 px-5 py-2 text-2xl font-semibold text-white hover:bg-blue-700"
              >
                Submit
              </button>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

export default AttendanceModal;
