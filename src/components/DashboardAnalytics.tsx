import { Issue, UserRole } from "../types";
import { AlertCircle, Clock, CheckCircle2, FileText, BarChart3, PieChart } from "lucide-react";

interface DashboardAnalyticsProps {
  role: UserRole;
  issues: Issue[];
  currentCitizenName: string;
}

export default function DashboardAnalytics({ role, issues, currentCitizenName }: DashboardAnalyticsProps) {
  // Filter issues based on role
  const relevantIssues = role === "citizen" 
    ? issues.filter(i => i.reporterName === currentCitizenName)
    : issues;

  // Counts
  const total = relevantIssues.length;
  const reported = relevantIssues.filter(i => i.status === "Reported").length;
  const inProgress = relevantIssues.filter(i => i.status === "In Progress").length;
  const resolved = relevantIssues.filter(i => i.status === "Resolved").length;
  const openCount = reported + inProgress;

  const criticalCount = relevantIssues.filter(i => i.criticality === "Critical").length;
  const highCount = relevantIssues.filter(i => i.criticality === "High").length;
  const mediumCount = relevantIssues.filter(i => i.criticality === "Medium").length;
  const lowCount = relevantIssues.filter(i => i.criticality === "Low").length;

  // Category counts
  const categories: Record<string, number> = {
    "Road Damage": 0,
    "Garbage": 0,
    "Water Leakage": 0,
    "Street Light": 0,
    "Public Safety": 0,
    "Other": 0
  };

  relevantIssues.forEach(i => {
    if (categories[i.category] !== undefined) {
      categories[i.category]++;
    } else {
      categories["Other"]++;
    }
  });

  const categoryEntries = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  const maxCategoryCount = Math.max(...Object.values(categories), 1);

  // Status breakdown helper for progress ring
  const resolvedPercent = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const inProgressPercent = total > 0 ? Math.round((inProgress / total) * 100) : 0;
  const reportedPercent = total > 0 ? Math.round((reported / total) * 100) : 0;

  return (
    <div className="space-y-6" id="dashboard-analytics-root">
      {/* Metrics Row */}
      {role === "citizen" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3" id="citizen-stats-grid">
          {/* Card 1: Total Submitted */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md" id="stat-card-total-submitted">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Submitted</p>
                <h3 className="mt-2 text-3xl font-extrabold text-slate-900 font-mono tracking-tight">{total}</h3>
              </div>
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <FileText className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
              <span className="font-semibold text-indigo-600 mr-1.5">100%</span> of your reported concerns logged
            </div>
          </div>

          {/* Card 2: Open Issues */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md" id="stat-card-open-issues">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Open Issues</p>
                <h3 className="mt-2 text-3xl font-extrabold text-slate-900 font-mono tracking-tight">{openCount}</h3>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock className="h-6 w-6" id="pulse-clock-icon" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
              <span className="font-semibold text-amber-600 mr-1.5">{reported} Reported</span> • {inProgress} In Progress
            </div>
          </div>

          {/* Card 3: Resolved Issues */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md" id="stat-card-resolved-issues">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Resolved Issues</p>
                <h3 className="mt-2 text-3xl font-extrabold text-slate-900 font-mono tracking-tight">{resolved}</h3>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
              <div className="flex w-full items-center gap-2">
                <div className="h-2 w-24 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${resolvedPercent}%` }} />
                </div>
                <span className="font-semibold text-emerald-600">{resolvedPercent}% Resolved Rate</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" id="admin-stats-grid">
          {/* Card 1: Total Issues */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md" id="admin-stat-total">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total System Issues</p>
                <h3 className="mt-1.5 text-2xl font-bold text-slate-900 font-mono">{total}</h3>
              </div>
              <div className="rounded-xl bg-slate-100 p-2.5 text-slate-700">
                <FileText className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center text-xs text-slate-400">
              Active tickets registered county-wide
            </div>
          </div>

          {/* Card 2: Critical Urgency */}
          <div className="relative overflow-hidden rounded-2xl border border-rose-100 bg-rose-50/30 p-5 shadow-sm transition-all hover:shadow-md" id="admin-stat-critical">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">Critical Priority</p>
                <h3 className="mt-1.5 text-2xl font-bold text-rose-600 font-mono flex items-center gap-2">
                  {criticalCount}
                  {criticalCount > 0 && (
                    <span className="flex h-2.5 w-2.5 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span>
                    </span>
                  )}
                </h3>
              </div>
              <div className="rounded-xl bg-rose-100 p-2.5 text-rose-600">
                <AlertCircle className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center text-xs text-rose-700 font-medium">
              Requires immediate action
            </div>
          </div>

          {/* Card 3: In Progress */}
          <div className="relative overflow-hidden rounded-2xl border border-amber-100 bg-amber-50/20 p-5 shadow-sm transition-all hover:shadow-md" id="admin-stat-inprogress">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">In Progress</p>
                <h3 className="mt-1.5 text-2xl font-bold text-amber-700 font-mono">{inProgress}</h3>
              </div>
              <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center text-xs text-amber-700">
              Active municipal crew dispatches
            </div>
          </div>

          {/* Card 4: Resolved Issues */}
          <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/20 p-5 shadow-sm transition-all hover:shadow-md" id="admin-stat-resolved">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">Completed Repairs</p>
                <h3 className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono">{resolved}</h3>
              </div>
              <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center text-xs text-emerald-700">
              {resolvedPercent}% resolved rate to date
            </div>
          </div>
        </div>
      )}

      {/* Visual Analytics Bento Block */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" id="analytics-visualization-row">
        {/* Left Bento: Category Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7" id="analytics-left-bento">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4" id="category-chart-header">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-indigo-600" />
              <h4 className="text-sm font-bold text-slate-800 font-display tracking-tight">Issues by Infrastructure Category</h4>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-500 font-mono">Count Distribution</span>
          </div>

          <div className="mt-5 space-y-4" id="category-bars-list">
            {categoryEntries.map(([catName, count]) => {
              const widthPct = total > 0 ? (count / maxCategoryCount) * 100 : 0;
              return (
                <div key={catName} className="space-y-1" id={`category-bar-${catName.replace(" ", "-")}`}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{catName}</span>
                    <span className="font-mono text-slate-500 font-bold bg-slate-50 px-2 py-0.5 rounded-md">{count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        catName === "Road Damage" ? "bg-amber-500" :
                        catName === "Garbage" ? "bg-emerald-500" :
                        catName === "Water Leakage" ? "bg-blue-500" :
                        catName === "Street Light" ? "bg-yellow-400" :
                        catName === "Public Safety" ? "bg-rose-500" : "bg-slate-400"
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Bento: Urgency & Process Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 flex flex-col justify-between" id="analytics-right-bento">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4" id="urgency-chart-header">
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-indigo-600" />
              <h4 className="text-sm font-bold text-slate-800 font-display tracking-tight">Urgency & Progress Ratios</h4>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-500 font-mono">Ratios</span>
          </div>

          {/* Quick Urgency Grid */}
          <div className="my-5 grid grid-cols-2 gap-3" id="urgency-grid">
            <div className="rounded-xl bg-rose-50/40 border border-rose-100/50 p-3.5 text-center" id="urgency-block-critical">
              <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider block">Critical</span>
              <span className="mt-1 block text-2xl font-bold text-rose-700 font-mono">{criticalCount}</span>
            </div>
            <div className="rounded-xl bg-orange-50/40 border border-orange-100/50 p-3.5 text-center" id="urgency-block-high">
              <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider block">High</span>
              <span className="mt-1 block text-2xl font-bold text-orange-700 font-mono">{highCount}</span>
            </div>
            <div className="rounded-xl bg-amber-50/40 border border-amber-100/50 p-3.5 text-center" id="urgency-block-medium">
              <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block">Medium</span>
              <span className="mt-1 block text-2xl font-bold text-amber-700 font-mono">{mediumCount}</span>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 text-center" id="urgency-block-low">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Low</span>
              <span className="mt-1 block text-2xl font-bold text-slate-700 font-mono">{lowCount}</span>
            </div>
          </div>

          {/* Completion Ratio */}
          <div className="border-t border-slate-100 pt-4" id="completion-ratio-section">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5" id="completion-text-row">
              <span className="font-semibold">Resolution Rate</span>
              <span className="font-bold text-emerald-600">{resolvedPercent}% Completed</span>
            </div>
            <div className="flex h-3 gap-1 overflow-hidden rounded-full bg-slate-100" id="combined-progress-track">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${resolvedPercent}%` }} title={`Resolved: ${resolvedPercent}%`} />
              <div className="h-full bg-amber-500 transition-all" style={{ width: `${inProgressPercent}%` }} title={`In Progress: ${inProgressPercent}%`} />
              <div className="h-full bg-indigo-500 transition-all" style={{ width: `${reportedPercent}%` }} title={`Reported: ${reportedPercent}%`} />
            </div>
            <div className="mt-2.5 flex flex-wrap justify-between text-[9px] font-bold uppercase tracking-wider text-slate-400" id="legend-row">
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block"></span>Resolved</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-amber-500 inline-block"></span>In Progress</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-indigo-500 inline-block"></span>Reported</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
