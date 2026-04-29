function HODSidebar({
  activeTab,
  onChangeTab,
  onChangeRole,
  showApprovalAlert,
  showLeaveApprovalAlert,
}) {
  const tabs = [
    { id: "curriculum", label: "Curriculum Setup" },
    { id: "approvals", label: "Approvals" },
    { id: "leave-approvals", label: "Leave approvals" },
    { id: "task-management", label: "Task management" },
  ];

  return (
    <aside className="bg-linear-to-b from-[#0b4da1] to-[#05263f] px-4 py-6 text-slate-100 lg:px-5 lg:py-7 lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-2 py-2">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="size-3.5 rounded-full bg-linear-to-br from-[#4ea8ff] to-[#cfe9ff] shadow-[0_0_0_4px_rgba(78,168,255,0.18)]"
          />
          <h1 className="text-xl font-bold tracking-wide">Science HOD</h1>
        </div>
        <button
          type="button"
          onClick={() => onChangeRole("teacher")}
          className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/90 hover:bg-white/10"
        >
          Teacher View
        </button>
      </div>

      <nav
        className="mt-6 flex gap-2 pb-1 lg:mt-8 lg:flex-col lg:gap-2"
        aria-label="HOD navigation"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeTab(tab.id)}
            className={`flex items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium transition hover:translate-x-1 hover:bg-white/10 min-w-33 lg:min-w-0 ${
              activeTab === tab.id ? "bg-[#1f2937]" : "bg-transparent"
            }`}
          >
            <span>{tab.label}</span>
            {tab.id === "approvals" && showApprovalAlert ? (
              <span
                aria-label="New approvals pending"
                className="size-2.5 rounded-full bg-red-500"
              />
            ) : tab.id === "leave-approvals" && showLeaveApprovalAlert ? (
              <span
                aria-label="New leave approvals pending"
                className="size-2.5 rounded-full bg-red-500"
              />
            ) : null}
          </button>
        ))}
      </nav>
    </aside>
  );
}

export default HODSidebar;
