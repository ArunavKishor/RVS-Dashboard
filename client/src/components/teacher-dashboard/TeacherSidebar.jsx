function TeacherSidebar({ activeMenu, onChangeMenu, baseMenuItemClasses }) {
  return (
    <aside className="bg-linear-to-b from-[#12343b] to-[#0d272d] px-4 py-6 text-slate-100 lg:px-5 lg:py-7">
      <div className="flex items-center gap-3 px-2 py-2">
        <span
          aria-hidden="true"
          className="size-3.5 rounded-full bg-linear-to-br from-[#d96c3f] to-[#ffd2bd] shadow-[0_0_0_4px_rgba(217,108,63,0.2)]"
        />
        <h1 className="text-xl font-bold tracking-wide">RVS Teacher</h1>
      </div>

      <nav
        aria-label="Main navigation"
        className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:mt-8 lg:flex-col lg:gap-2"
      >
        <button
          className={`${baseMenuItemClasses} ${
            activeMenu === "overview" ? "bg-[#2f5962]" : "bg-transparent"
          } min-w-33 lg:min-w-0`}
          type="button"
          onClick={() => onChangeMenu("overview")}
        >
          Overview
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
        <button
          className={`${baseMenuItemClasses} ${
            activeMenu === "progress" ? "bg-[#2f5962]" : "bg-transparent"
          } min-w-33 lg:min-w-0`}
          type="button"
          onClick={() => onChangeMenu("progress")}
        >
          Update Progress
        </button>
      </nav>
    </aside>
  );
}

export default TeacherSidebar;
