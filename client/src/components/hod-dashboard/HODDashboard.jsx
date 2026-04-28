import { useState } from "react";

import ApprovalsTab from "./ApprovalsTab";
import CurriculumSetupTab from "./CurriculumSetupTab";
import HODSidebar from "./HODSidebar";
import TaskManagementTab from "./TaskManagementTab";
import { getTeacherSuggestionsForClass } from "../../sharedPlannerStore";
import { hodApprovals, hodSubject, hodStandards } from "../../hodDashboardData";

function HODDashboard({ onChangeRole }) {
  const [activeTab, setActiveTab] = useState("curriculum");
  const classNames = [...new Set(hodStandards.map((item) => item.className))];
  const teacherNames = [
    ...new Set(hodApprovals.map((item) => item.teacher).filter(Boolean)),
  ];

  const isPendingOrNewStatus = (status = "") => {
    const normalizedStatus = status.toLowerCase().trim();
    return (
      normalizedStatus.includes("pending") || normalizedStatus.includes("new")
    );
  };

  const hasPendingCurriculumApproval = hodApprovals.some((item) =>
    isPendingOrNewStatus(item.status),
  );

  const hasPendingSuggestionApproval = hodStandards.some((standard) => {
    const classSuggestions = getTeacherSuggestionsForClass(standard.className);
    return Object.values(classSuggestions).some((suggestion) =>
      isPendingOrNewStatus(suggestion.status || "Pending review"),
    );
  });

  const hasApprovalAlert =
    hasPendingCurriculumApproval ||
    hasPendingSuggestionApproval ||
    (function () {
      try {
        const raw = localStorage.getItem("teacherLeaves_v1");
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        return parsed.some((l) => isPendingOrNewStatus(l.status));
      } catch (e) {
        return false;
      }
    })();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_15%_10%,#dcfce7_0%,transparent_34%),radial-gradient(circle_at_90%_90%,#dbeafe_0%,transparent_32%),#eff6ff] text-slate-800">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        <HODSidebar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          onChangeRole={onChangeRole}
          showApprovalAlert={hasApprovalAlert}
        />

        <main className="p-4 sm:p-6 lg:p-8">
          <header className="sticky top-0 z-10 rounded-2xl border border-white/50 bg-white/90 p-6 shadow-[0_12px_30px_rgba(17,45,52,0.10)] backdrop-blur">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16a34a]">
                  {hodSubject} HOD Role
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  {hodSubject} Curriculum Standards Control Center
                </h2>
                <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-600 sm:text-base">
                  Define central Science standards once, apply them to all
                  Science lesson plans, and manage approvals without duplicating
                  academic rules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onChangeRole("teacher")}
                className="rounded-xl bg-[#183f46] px-4 py-2 text-sm font-semibold text-white"
              >
                Switch to Teacher View
              </button>
            </div>
          </header>

          <div className="mt-6">
            {activeTab === "curriculum" && (
              <CurriculumSetupTab standards={hodStandards} />
            )}
            {activeTab === "approvals" && (
              <ApprovalsTab
                approvals={hodApprovals}
                onNavigateToTab={setActiveTab}
              />
            )}
            {activeTab === "leave-approvals" && (
              <ApprovalsTab
                approvals={hodApprovals}
                onNavigateToTab={setActiveTab}
                onlySection="leaves"
              />
            )}
            {activeTab === "task-management" && (
              <TaskManagementTab
                classNames={classNames}
                teacherNames={teacherNames}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default HODDashboard;
