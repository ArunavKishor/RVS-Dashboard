import { useEffect, useState } from "react";

function formatDateTime(ts) {
  const d = new Date(ts);
  return d.toLocaleString();
}

export default function LeaveManagementSection({ teacherName = "You" }) {
  const STORAGE_KEY = "teacherLeaves_v1";
  const [leaves, setLeaves] = useState([]);
  const [leavesLeftMap, setLeavesLeftMap] = useState(() => {
    try {
      const raw = localStorage.getItem("teacherLeavesLeft");
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  });
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [attachments, setAttachments] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setLeaves(JSON.parse(raw));
    } catch (e) {
      console.error("Failed to load leaves", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(leaves));
    } catch (e) {
      console.error("Failed to save leaves", e);
    }
  }, [leaves]);

  useEffect(() => {
    try {
      localStorage.setItem("teacherLeavesLeft", JSON.stringify(leavesLeftMap));
    } catch (e) {
      console.error("Failed to save leavesLeft", e);
    }
  }, [leavesLeftMap]);

  // ensure current teacher has a default balance
  useEffect(() => {
    setLeavesLeftMap((prev) => {
      if (prev && Object.prototype.hasOwnProperty.call(prev, teacherName))
        return prev;
      return { ...prev, [teacherName]: 12 };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherName]);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    const promises = files.map((file) => {
      return new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res({ name: file.name, data: reader.result });
        reader.onerror = rej;
        reader.readAsDataURL(file);
      });
    });

    const results = await Promise.all(promises);
    setAttachments((prev) => [...prev, ...results]);
    e.target.value = null;
  };

  const applyLeave = () => {
    if (!fromDate) {
      alert("Please choose a start date (or select half day).");
      return;
    }

    if (!isHalfDay && !toDate) {
      alert("Please choose an end date for full day leave.");
      return;
    }

    const id = `${Date.now()}`;
    const newLeave = {
      id,
      from: fromDate,
      to: isHalfDay ? fromDate : toDate,
      isHalfDay: !!isHalfDay,
      teacher: teacherName,
      reason: reason.trim(),
      attachments,
      status: "Pending",
      appliedAt: Date.now(),
    };

    setLeaves((prev) => [newLeave, ...prev]);

    // reset form
    setIsHalfDay(false);
    setFromDate("");
    setToDate("");
    setReason("");
    setAttachments([]);
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <section>
      <h3 className="text-xl font-semibold">Leave Management</h3>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="font-medium">Apply for leave / half day</p>

          <div className="mt-3 flex flex-col gap-3">
            <label className="text-sm">From</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-md border px-3 py-2"
            />

            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={isHalfDay}
                onChange={(e) => {
                  setIsHalfDay(e.target.checked);
                  if (e.target.checked) setToDate("");
                }}
              />
              Half day
            </label>

            {!isHalfDay && (
              <>
                <label className="text-sm">To</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="rounded-md border px-3 py-2"
                />
              </>
            )}

            <label className="text-sm">Reason / Application</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="rounded-md border px-3 py-2"
            />

            <label className="text-sm">Attachments (optional)</label>
            <input type="file" multiple onChange={handleFileChange} />

            {attachments.length > 0 && (
              <div className="mt-2">
                <p className="text-sm font-medium">Files</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {attachments.map((att, i) => (
                    <li key={i} className="flex items-center justify-between">
                      <span className="truncate pr-2">{att.name}</span>
                      <button
                        type="button"
                        onClick={() => removeAttachment(i)}
                        className="text-rose-600"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-3">
              <button
                type="button"
                onClick={applyLeave}
                className="rounded-md bg-[#0d94a3] px-4 py-2 text-white"
              >
                Submit Application
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <p className="font-medium">Leaves left with teacher</p>
            <div className="mt-3 flex items-center justify-between">
              <div className="text-sm text-slate-600">Available balance</div>
              <div className="text-lg font-semibold text-slate-900">
                {leavesLeftMap[teacherName] ?? 12}
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <p className="font-medium">Previous applications</p>

            {leaves.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No records yet.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {leaves.map((lv) => (
                  <li
                    key={lv.id}
                    className="flex items-start justify-between gap-3 rounded-md border px-3 py-3"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <p className="font-semibold">
                          {lv.isHalfDay ? "Half day" : "Leave"}
                        </p>
                        <span className="text-sm text-slate-500">
                          {lv.from}
                          {lv.isHalfDay ? "" : ` → ${lv.to}`}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-slate-600 truncate">
                        {lv.reason || "(no reason provided)"}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        Applied: {formatDateTime(lv.appliedAt)}
                      </p>

                      {lv.attachments?.length > 0 && (
                        <details className="mt-2 text-sm">
                          <summary className="cursor-pointer text-slate-600">
                            View attachments ({lv.attachments.length})
                          </summary>
                          <ul className="mt-2 space-y-1 text-xs">
                            {lv.attachments.map((a, idx) => (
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

                    <div className="flex flex-col items-end">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          lv.status === "Approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : lv.status === "Rejected"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {lv.status}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          // simple client-side toggle between Pending/Cancelled for demo
                          setLeaves((prev) =>
                            prev.map((p) =>
                              p.id === lv.id
                                ? {
                                    ...p,
                                    status:
                                      p.status === "Cancelled"
                                        ? "Pending"
                                        : "Cancelled",
                                  }
                                : p,
                            ),
                          );
                        }}
                        className="mt-3 text-xs text-slate-500"
                      >
                        Toggle Cancel
                      </button>
                    </div>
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
