function AssignmentManagementSection({ myClassCards, onOpenAssignmentModal }) {
  const handleManageAssignment = (classItem) => {
    onOpenAssignmentModal(classItem);
  };

  return (
    <section className="mt-6" aria-label="Assignment management">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xl font-semibold">Assignment Management</h3>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {myClassCards.map((item) => (
          <article
            className="rounded-2xl bg-white/90 p-5 shadow-[0_12px_30px_rgba(17,45,52,0.12)]"
            key={item.id}
          >
            <h4 className="text-lg font-semibold text-slate-800">
              {item.className}
            </h4>
            <p className="mt-2 text-sm text-slate-600">
              Subject: {item.subject}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700">
              Total Covered: {item.covered}%
            </p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleManageAssignment(item)}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Manage Assignment
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default AssignmentManagementSection;
