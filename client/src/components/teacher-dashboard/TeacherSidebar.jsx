function TeacherSidebar({
  activeMenu,
  onChangeMenu,
  baseMenuItemClasses,
  showLeaveManagementAlert,
  showSuggestionMeetingAlert,
}) {
  const openLmsPortal = () => {
    window.open(
      "https://learn.ricr.in/login/index.php",
      "_blank",
      "noopener,noreferrer",
    );
  };

  const logoutUser = () => {
    window.location.assign("https://learn.ricr.in/login/index.php");
  };

  return (
    <aside className="flex min-h-screen flex-col bg-linear-to-b from-[#0b4da1] to-[#05263f] px-4 py-6 text-slate-100 lg:sticky lg:top-0 lg:h-screen lg:w-81.25 lg:self-start lg:overflow-hidden lg:px-5 lg:py-7">
      <div className="flex items-center gap-3 px-2 py-2">
        <span
          aria-hidden="true"
          className="size-3.5 rounded-full bg-linear-to-br from-[#d96c3f] to-[#ffd2bd] shadow-[0_0_0_4px_rgba(217,108,63,0.2)]"
        />
        <h1 className="text-xl font-bold tracking-wide">RVS Teacher</h1>
      </div>

      <nav
        aria-label="Main navigation"
        className="mt-6 flex flex-col gap-2 lg:mt-8"
      >
        <button
          className={`${baseMenuItemClasses} ${
            activeMenu === "overview" ? "bg-[#2f5962]" : "bg-transparent"
          } min-w-33 lg:min-w-0 relative`}
          type="button"
          onClick={() => onChangeMenu("overview")}
        >
          <span>Overview</span>
          {showSuggestionMeetingAlert && (
            <span className="absolute right-2 top-2 size-2.5 rounded-full bg-red-500 shadow-sm" />
          )}
        </button>
        <button
          className={`${baseMenuItemClasses} ${
            activeMenu === "classes" ? "bg-[#2f5962]" : "bg-transparent"
          } min-w-33 lg:min-w-0`}
          type="button"
          onClick={() => onChangeMenu("classes")}
        >
          My Classes
        </button>
        {/* Update Progress removed from sidebar per request */}

        <button
          className={`${baseMenuItemClasses} ${
            activeMenu === "assignedTasks" ? "bg-[#2f5962]" : "bg-transparent"
          } min-w-33 lg:min-w-0`}
          type="button"
          onClick={() => onChangeMenu("assignedTasks")}
        >
          Assigned tasks
        </button>
        <button
          className={`${baseMenuItemClasses} bg-transparent min-w-33 lg:min-w-0 relative`}
          type="button"
          onClick={() => onChangeMenu("leaveManagement")}
        >
          <span>Leave Management</span>
          {showLeaveManagementAlert && (
            <span className="absolute right-2 top-2 size-2.5 rounded-full bg-red-500 shadow-sm" />
          )}
        </button>
        <button
          className={`${baseMenuItemClasses} bg-transparent min-w-33 lg:min-w-0`}
          type="button"
          onClick={openLmsPortal}
        >
          LMS
        </button>
      </nav>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={logoutUser}
          className={`${baseMenuItemClasses} w-full bg-transparent text-rose-100 hover:bg-rose-500/20`}
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

export default TeacherSidebar;
