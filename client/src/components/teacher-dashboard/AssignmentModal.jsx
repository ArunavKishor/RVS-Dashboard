import { useState } from "react";

const ASSIGNMENT_TYPES = [
  { value: "homework", label: "Homework" },
  { value: "classwork", label: "Class Work" },
  { value: "project", label: "Project" },
  { value: "quiz", label: "Quiz" },
  { value: "test", label: "Test" },
  { value: "practical", label: "Practical" },
];

function AssignmentModal({ isOpen, selectedClass, onClose, onSave }) {
  const [assignmentType, setAssignmentType] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen || !selectedClass) {
    return null;
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setFileName(file.name);
    }
  };

  const handleSave = () => {
    if (!assignmentType.trim()) {
      alert("Please select an assignment type");
      return;
    }

    if (!uploadedFile) {
      alert("Please upload an assignment file");
      return;
    }

    setIsSaving(true);

    // Simulate save operation
    setTimeout(() => {
      onSave({
        className: selectedClass.className,
        assignmentType,
        fileName,
        uploadedAt: new Date().toLocaleString(),
      });

      // Reset form
      setAssignmentType("");
      setUploadedFile(null);
      setFileName("");
      setIsSaving(false);
      onClose();
    }, 1000);
  };

  const handleClear = () => {
    setUploadedFile(null);
    setFileName("");
  };

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6"
      onClick={onClose}
    >
      <section
        className="w-full max-w-2xl rounded-2xl bg-white shadow-[0_20px_50px_rgba(15,23,42,0.35)] overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="bg-linear-to-r from-blue-600 to-blue-500 px-6 py-4 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">
                Manage Assignment - {selectedClass.className}
              </h3>
              <p className="mt-1 text-sm text-blue-100">
                {selectedClass.subject} | Covered: {selectedClass.covered}%
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-white/20 p-2 text-white hover:bg-white/30"
              aria-label="Close modal"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <div className="space-y-3">
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">
                Assignment Type
              </span>
              <select
                value={assignmentType}
                onChange={(event) => setAssignmentType(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Select assignment type...</option>
                {ASSIGNMENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">
                Upload Assignment File
              </span>
              <div className="mt-2 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-blue-400 hover:bg-blue-50">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  id="assignment-file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
                />
                <label htmlFor="assignment-file" className="cursor-pointer">
                  <div className="flex flex-col items-center gap-2">
                    <svg
                      className="h-8 w-8 text-slate-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    <p className="text-sm font-medium text-slate-600">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-slate-500">
                      PDF, DOC, PPT, XLS, JPG, PNG (Max 10MB)
                    </p>
                  </div>
                </label>
              </div>
            </label>

            {fileName && (
              <div className="flex items-center justify-between rounded-lg bg-green-50 px-4 py-3 border border-green-200">
                <div className="flex items-center gap-2">
                  <svg
                    className="h-5 w-5 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-green-900">
                      {fileName}
                    </p>
                    <p className="text-xs text-green-700">
                      File ready for upload
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-semibold text-green-700 hover:text-green-900"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3 border-t pt-6">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg bg-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !assignmentType || !uploadedFile}
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save Assignment"}
              </button>
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={!assignmentType || !uploadedFile}
              className="w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit for Review
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AssignmentModal;
