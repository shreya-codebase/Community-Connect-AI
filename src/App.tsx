import React from "react";
import { initialIssues } from "./initialIssues";
import { Issue, UserRole, IssueStatus, IssueCategory, IssueCriticality } from "./types";
import Navbar from "./components/Navbar";
import DashboardAnalytics from "./components/DashboardAnalytics";
import ReportIssueForm from "./components/ReportIssueForm";
import IssueCard from "./components/IssueCard";
import AuthScreen from "./components/AuthScreen";
import SOSAlarmModal from "./components/SOSAlarmModal";
import { Plus, LayoutDashboard, ListTodo, CheckCircle, Filter, AlertTriangle, AlertCircle, RefreshCw } from "lucide-react";

export default function App() {
  const [currentRole, setCurrentRole] = React.useState<UserRole>(() => {
    return (localStorage.getItem("civicfix_role") as UserRole) || "citizen";
  });
  const [userName, setUserName] = React.useState<string>(() => {
    return localStorage.getItem("civicfix_username") || "Sarah Jenkins";
  });
  const [isLoggedIn, setIsLoggedIn] = React.useState<boolean>(() => {
    return localStorage.getItem("civicfix_logged_in") === "true";
  });

  const handleLoginSuccess = (role: UserRole, name: string) => {
    setCurrentRole(role);
    setUserName(name);
    setIsLoggedIn(true);
    localStorage.setItem("civicfix_role", role);
    localStorage.setItem("civicfix_username", name);
    localStorage.setItem("civicfix_logged_in", "true");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem("civicfix_logged_in");
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    localStorage.setItem("civicfix_role", role);
    setIsLoggedIn(false);
    localStorage.removeItem("civicfix_logged_in");
  };
  
  // Tab navigation states
  const [citizenTab, setCitizenTab] = React.useState<"dashboard" | "report" | "track" | "resolved">("dashboard");
  const [adminTab, setAdminTab] = React.useState<"dashboard" | "manage">("dashboard");
  const [citizenFilterScope, setCitizenFilterScope] = React.useState<"all" | "my-reports">("all");
  const [isSOSOpen, setIsSOSOpen] = React.useState(false);

  // Core issues database state
  const [issues, setIssues] = React.useState<Issue[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submittingError, setSubmittingError] = React.useState<string | null>(null);

  // Administrative Filters state
  const [filterCategory, setFilterCategory] = React.useState<IssueCategory | "All">("All");
  const [filterCriticality, setFilterCriticality] = React.useState<IssueCriticality | "All">("All");
  const [filterStatus, setFilterStatus] = React.useState<IssueStatus | "All">("All");

  // Initialize data from LocalStorage or fall back to pre-seeded list
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem("civicfix_issues");
      if (stored) {
        setIssues(JSON.parse(stored));
      } else {
        setIssues(initialIssues);
        localStorage.setItem("civicfix_issues", JSON.stringify(initialIssues));
      }
    } catch (e) {
      console.error("Failed to read from localStorage, using static initial issues:", e);
      setIssues(initialIssues);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save changes back to LocalStorage
  const saveIssuesToStorage = (updatedList: Issue[]) => {
    setIssues(updatedList);
    try {
      localStorage.setItem("civicfix_issues", JSON.stringify(updatedList));
    } catch (e) {
      console.error("Failed to write to localStorage:", e);
    }
  };

  // Reset demo back to pre-seeded defaults
  const handleResetDemo = () => {
    if (window.confirm("Are you sure you want to reset the database to pre-seeded hackathon defaults? All your custom reports will be cleared.")) {
      saveIssuesToStorage(initialIssues);
      setCitizenTab("dashboard");
      setAdminTab("dashboard");
      setFilterCategory("All");
      setFilterCriticality("All");
      setFilterStatus("All");
    }
  };

  // Citizen submission pipeline: triggers server-side Gemini analysis
  const handleReportIssue = async (newReportData: {
    description: string;
    location: string;
    beforeImage: string;
    reporterName: string;
  }) => {
    setSubmittingError(null);

    // Extract mime-type from base64 string if custom uploaded
    let mimeType = "image/jpeg";
    if (newReportData.beforeImage.startsWith("data:")) {
      const matches = newReportData.beforeImage.match(/data:([^;]+);base64,/);
      if (matches && matches[1]) {
        mimeType = matches[1];
      }
    }

    try {
      // POST payload with Base64 image + text description to backend proxy
      const response = await fetch("/api/analyze-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: newReportData.description,
          imageBase64: newReportData.beforeImage,
          imageMimeType: mimeType,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP code ${response.status}`);
      }

      const aiAnalysis = await response.json();

      // Formulate a new strongly-typed issue with Gemini analysis
      const createdIssue: Issue = {
        id: `CF-${Math.floor(1000 + Math.random() * 9000)}`,
        reporterName: newReportData.reporterName,
        timestamp: new Date().toISOString(),
        description: newReportData.description,
        location: newReportData.location,
        beforeImage: newReportData.beforeImage,
        status: "Reported",
        category: aiAnalysis.category as IssueCategory || "Other",
        criticality: aiAnalysis.criticality as IssueCriticality || "Medium",
        reasoning: aiAnalysis.reasoning || "Categorized based on municipal guidelines.",
      };

      const updatedList = [createdIssue, ...issues];
      saveIssuesToStorage(updatedList);

      // Instantly direct user to tracking list so they can view the outcome
      setCitizenTab("track");
    } catch (error: any) {
      console.error("Failed to submit and analyze issue:", error);
      setSubmittingError("The Gemini AI analysis failed. Registering the ticket under Local Fallback mode.");
      
      // Local fallback formulation if offline or missing API key so demo NEVER stalls
      const localClassification = localFallbackAnalyzer(newReportData.description);
      const createdFallbackIssue: Issue = {
        id: `CF-${Math.floor(1000 + Math.random() * 9000)}`,
        reporterName: newReportData.reporterName,
        timestamp: new Date().toISOString(),
        description: newReportData.description,
        location: newReportData.location,
        beforeImage: newReportData.beforeImage,
        status: "Reported",
        category: localClassification.category as IssueCategory,
        criticality: localClassification.criticality as IssueCriticality,
        reasoning: localClassification.reasoning + " (Calculated via client fallback engine)",
      };

      const updatedList = [createdFallbackIssue, ...issues];
      saveIssuesToStorage(updatedList);
      setCitizenTab("track");
    }
  };

  // Status transition pipeline (Admins update tickets)
  const handleStatusChange = (
    id: string,
    nextStatus: IssueStatus,
    afterImage?: string,
    resolutionNote?: string
  ) => {
    const updated = issues.map((item) => {
      if (item.id === id) {
        const updatedItem = { ...item, status: nextStatus };
        if (nextStatus === "Resolved") {
          updatedItem.afterImage = afterImage;
          updatedItem.resolutionNote = resolutionNote;
          updatedItem.resolvedAt = new Date().toISOString();
        }
        return updatedItem;
      }
      return item;
    });
    saveIssuesToStorage(updated);
  };

  const handleAddComment = (id: string, text: string, author: string, role: "citizen" | "admin") => {
    const updated = issues.map((item) => {
      if (item.id === id) {
        const comments = item.comments || [];
        const newComment = {
          id: `cmt-${Math.floor(1000 + Math.random() * 9000)}`,
          author,
          role,
          text,
          timestamp: new Date().toISOString(),
        };
        return {
          ...item,
          comments: [...comments, newComment],
        };
      }
      return item;
    });
    saveIssuesToStorage(updated);
  };

  const handleVotePoll = (id: string, option: IssueCriticality) => {
    const updated = issues.map((item) => {
      if (item.id === id) {
        const currentPoll = item.poll || { lowVotes: 2, mediumVotes: 4, highVotes: 1, criticalVotes: 0 };
        const nextPoll = { ...currentPoll };
        if (option === "Low") nextPoll.lowVotes += 1;
        else if (option === "Medium") nextPoll.mediumVotes += 1;
        else if (option === "High") nextPoll.highVotes += 1;
        else if (option === "Critical") nextPoll.criticalVotes += 1;
        return {
          ...item,
          poll: nextPoll,
        };
      }
      return item;
    });
    saveIssuesToStorage(updated);
  };

  // Local helper for fallback matching in client to ensure full self-containment
  const localFallbackAnalyzer = (desc: string): { category: string; criticality: string; reasoning: string } => {
    const text = desc.toLowerCase();
    let category = "Other";
    let criticality = "Medium";
    
    if (text.includes("pothole") || text.includes("road") || text.includes("street")) category = "Road Damage";
    else if (text.includes("garbage") || text.includes("trash") || text.includes("waste")) category = "Garbage";
    else if (text.includes("leak") || text.includes("pipe") || text.includes("water")) category = "Water Leakage";
    else if (text.includes("light") || text.includes("bulb") || text.includes("dark")) category = "Street Light";
    else if (text.includes("safety") || text.includes("danger") || text.includes("hazard")) category = "Public Safety";

    if (text.includes("school") || text.includes("children") || text.includes("accident") || text.includes("injury")) {
      criticality = "Critical";
    } else if (text.includes("high") || text.includes("burst")) {
      criticality = "High";
    }

    return {
      category,
      criticality,
      reasoning: `Auto-categorized as ${category} with a ${criticality} urgency.`,
    };
  };

  // Filter computations
  const getFilteredIssues = () => {
    let list = [...issues];

    // Citizen sees only their own reported issues, except if looking at resolved portfolio or tracking community issues
    if (currentRole === "citizen") {
      if (citizenTab === "track") {
        if (citizenFilterScope === "all") {
          list = list.filter((i) => i.status !== "Resolved");
        } else {
          list = list.filter((i) => i.reporterName === userName && i.status !== "Resolved");
        }
      } else if (citizenTab === "resolved") {
        list = list.filter((i) => i.status === "Resolved");
      } else {
        list = list.filter((i) => i.reporterName === userName);
      }
    } else {
      // Admin filters
      if (filterCategory !== "All") {
        list = list.filter((i) => i.category === filterCategory);
      }
      if (filterCriticality !== "All") {
        list = list.filter((i) => i.criticality === filterCriticality);
      }
      if (filterStatus !== "All") {
        list = list.filter((i) => i.status === filterStatus);
      }
    }

    return list;
  };

  const filteredIssues = getFilteredIssues();

  if (!isLoggedIn) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} initialRole={currentRole} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="civicfix-app-root">
      {/* Dynamic Header & Navigation */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        userName={userName}
        setUserName={setUserName}
        onLogout={handleLogout}
        onSOSClick={() => setIsSOSOpen(true)}
      />

      {/* Main Container */}
      <main className="mx-auto w-full max-w-7xl flex-grow px-4 py-8 sm:px-6 lg:px-8" id="app-main-content">
        
        {/* Portal Information Banner */}
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center" id="portal-intro-banner">
          <div>
            <h2 className="font-display text-2xl font-black text-slate-900 tracking-tight" id="portal-title">
              {currentRole === "citizen" ? "Citizen Portal Dashboard" : "Government Admin Console"}
            </h2>
            <p className="text-xs text-slate-500 mt-1" id="portal-subtitle">
              {currentRole === "citizen"
                ? `Logged in as ${userName}. Lodge requests, verify updates, and monitor public repairs.`
                : "Operational queue for Municipal Public Works, Engineering, and Safety dispatch teams."}
            </p>
          </div>

          {/* Quick Controls */}
          <div className="flex items-center gap-2" id="quick-controls-wrapper">
            <button
              id="btn-reset-demo"
              onClick={handleResetDemo}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50 hover:text-slate-900 transition-all flex items-center gap-1.5"
              title="Reset data back to pre-seeded hacks template"
            >
              <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
              Reset Demo Data
            </button>
          </div>
        </div>

        {/* Warning notification for offline/fallback errors */}
        {submittingError && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3" id="alert-error-notification">
            <AlertCircle className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" />
            <div>
              <h5 className="text-xs font-bold text-rose-800">Operational Notice</h5>
              <p className="text-xs text-rose-700 mt-0.5">{submittingError}</p>
            </div>
          </div>
        )}

        {/* Portal-Specific Layouts */}
        {currentRole === "citizen" ? (
          /* CITIZEN PORTAL WORKFLOWS */
          <div className="space-y-6" id="citizen-flow-container">
            {/* Tab Navigation for Citizens */}
            <div className="flex border-b border-slate-200" id="citizen-tabs-bar">
              <nav className="-mb-px flex space-x-6" id="citizen-tabs-list">
                <button
                  id="tab-btn-citizen-dashboard"
                  onClick={() => setCitizenTab("dashboard")}
                  className={`flex items-center gap-2 border-b-2 py-3 text-xs font-bold transition-all ${
                    citizenTab === "dashboard"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  My Dashboard
                </button>
                <button
                  id="tab-btn-citizen-report"
                  onClick={() => setCitizenTab("report")}
                  className={`flex items-center gap-2 border-b-2 py-3 text-xs font-bold transition-all ${
                    citizenTab === "report"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  Report New Issue
                </button>
                <button
                  id="tab-btn-citizen-track"
                  onClick={() => setCitizenTab("track")}
                  className={`flex items-center gap-2 border-b-2 py-3 text-xs font-bold transition-all ${
                    citizenTab === "track"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  <ListTodo className="h-4 w-4" />
                  Community Issues Board ({issues.filter(i => i.status !== "Resolved").length})
                </button>
                <button
                  id="tab-btn-citizen-resolved"
                  onClick={() => setCitizenTab("resolved")}
                  className={`flex items-center gap-2 border-b-2 py-3 text-xs font-bold transition-all ${
                    citizenTab === "resolved"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  <CheckCircle className="h-4 w-4" />
                  Resolved Portfolio ({issues.filter(i => i.status === "Resolved").length})
                </button>
              </nav>
            </div>

            {/* Active Citizen Tab Content */}
            {citizenTab === "dashboard" && (
              <div className="space-y-6 animate-fade-in" id="citizen-tab-dashboard">
                <DashboardAnalytics role="citizen" issues={issues} currentCitizenName={userName} />
              </div>
            )}

            {citizenTab === "report" && (
              <div className="max-w-2xl mx-auto animate-fade-in" id="citizen-tab-report">
                <ReportIssueForm onSubmit={handleReportIssue} currentCitizenName={userName} />
              </div>
            )}

            {citizenTab === "track" && (
              <div className="space-y-6 animate-fade-in" id="citizen-tab-track">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-150 pb-4" id="track-header">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-800 font-display tracking-tight">Community Issues & Discussion Board</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Vote on criticality, discuss fixes, and read official municipal staff comments on active community reports.
                    </p>
                  </div>
                  
                  {/* Scope filter tabs */}
                  <div className="flex rounded-lg bg-slate-150 p-0.5 shrink-0 border border-slate-200" id="citizen-scope-selector">
                    <button
                      id="btn-scope-all"
                      type="button"
                      onClick={() => setCitizenFilterScope("all")}
                      className={`rounded-md px-3 py-1 text-xs font-bold transition-all ${
                        citizenFilterScope === "all"
                          ? "bg-white text-indigo-700 shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      All Active ({issues.filter(i => i.status !== "Resolved").length})
                    </button>
                    <button
                      id="btn-scope-mine"
                      type="button"
                      onClick={() => setCitizenFilterScope("my-reports")}
                      className={`rounded-md px-3 py-1 text-xs font-bold transition-all ${
                        citizenFilterScope === "my-reports"
                          ? "bg-white text-indigo-700 shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      My Reports ({issues.filter(i => i.reporterName === userName && i.status !== "Resolved").length})
                    </button>
                  </div>
                </div>

                {filteredIssues.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center" id="track-empty-state">
                    <ListTodo className="mx-auto h-12 w-12 text-slate-300" />
                    <h4 className="mt-4 text-sm font-bold text-slate-700">No active reports found</h4>
                    <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                      {citizenFilterScope === "all" 
                        ? "There are no unresolved community issues in the system right now." 
                        : "You haven't lodged any active reports yet or they have already been resolved."}
                    </p>
                    <button
                      id="btn-switch-to-report-empty"
                      onClick={() => setCitizenTab("report")}
                      className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition-all"
                    >
                      Report a New Pothole or Damage
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" id="track-issues-grid">
                    {filteredIssues.map((issue) => (
                      <IssueCard
                        key={issue.id}
                        issue={issue}
                        role="citizen"
                        onStatusChange={handleStatusChange}
                        onAddComment={handleAddComment}
                        onVotePoll={handleVotePoll}
                        currentUserName={userName}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {citizenTab === "resolved" && (
              <div className="space-y-6 animate-fade-in" id="citizen-tab-resolved">
                <div className="border-b border-slate-100 pb-3" id="resolved-header">
                  <h3 className="text-base font-extrabold text-slate-800">Public Repair Proofs & Verification Portfolio</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Viewing completed city repairs with side-by-side Before and After transparency documentation.
                  </p>
                </div>

                {filteredIssues.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center" id="resolved-empty-state">
                    <CheckCircle className="mx-auto h-12 w-12 text-slate-300" />
                    <h4 className="mt-4 text-sm font-bold text-slate-700">No resolved issues yet</h4>
                    <p className="mt-1 text-xs text-slate-400">
                      The municipal admin queue does not have any resolved issues logged at the moment.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" id="resolved-issues-grid">
                    {filteredIssues.map((issue) => (
                      <IssueCard
                        key={issue.id}
                        issue={issue}
                        role="citizen"
                        onStatusChange={handleStatusChange}
                        onAddComment={handleAddComment}
                        onVotePoll={handleVotePoll}
                        currentUserName={userName}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* ADMIN PORTAL WORKFLOWS */
          <div className="space-y-6" id="admin-flow-container">
            {/* Tab Navigation for Admins */}
            <div className="flex border-b border-slate-200" id="admin-tabs-bar">
              <nav className="-mb-px flex space-x-6" id="admin-tabs-list">
                <button
                  id="tab-btn-admin-dashboard"
                  onClick={() => setAdminTab("dashboard")}
                  className={`flex items-center gap-2 border-b-2 py-3 text-xs font-bold transition-all ${
                    adminTab === "dashboard"
                      ? "border-slate-900 text-slate-900"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  System Metrics & Bento Graphs
                </button>
                <button
                  id="tab-btn-admin-manage"
                  onClick={() => setAdminTab("manage")}
                  className={`flex items-center gap-2 border-b-2 py-3 text-xs font-bold transition-all ${
                    adminTab === "manage"
                      ? "border-slate-900 text-slate-900"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  <ListTodo className="h-4 w-4" />
                  Repair Dispatch Queue ({issues.filter(i => i.status !== "Resolved").length} Active)
                </button>
              </nav>
            </div>

            {/* Active Admin Tab Content */}
            {adminTab === "dashboard" && (
              <div className="space-y-6 animate-fade-in" id="admin-tab-dashboard">
                <DashboardAnalytics role="admin" issues={issues} currentCitizenName={userName} />
              </div>
            )}

            {adminTab === "manage" && (
              <div className="space-y-6 animate-fade-in" id="admin-tab-manage">
                {/* Advanced Multi-Tier Administrative Filtering controls */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm" id="admin-filters-panel">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 mb-3" id="filters-header">
                    <Filter className="h-4 w-4 text-slate-600" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Filter Municipal Queue</h4>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" id="filters-grid">
                    {/* Filter Category */}
                    <div id="filter-cat-container">
                      <label className="block text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1">
                        Infrastructure Category
                      </label>
                      <select
                        id="filter-category-select"
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value as IssueCategory | "All")}
                        className="h-8 w-full rounded border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="All">All Categories</option>
                        <option value="Road Damage">Road Damage</option>
                        <option value="Garbage">Garbage</option>
                        <option value="Water Leakage">Water Leakage</option>
                        <option value="Street Light">Street Light</option>
                        <option value="Public Safety">Public Safety</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Filter Criticality */}
                    <div id="filter-crit-container">
                      <label className="block text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1">
                        AI Urgency Classification
                      </label>
                      <select
                        id="filter-criticality-select"
                        value={filterCriticality}
                        onChange={(e) => setFilterCriticality(e.target.value as IssueCriticality | "All")}
                        className="h-8 w-full rounded border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="All">All Priorities</option>
                        <option value="Critical">Critical</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>

                    {/* Filter Status */}
                    <div id="filter-status-container">
                      <label className="block text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1">
                        Repair Status
                      </label>
                      <select
                        id="filter-status-select"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as IssueStatus | "All")}
                        className="h-8 w-full rounded border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Reported">Reported</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Queue Listings */}
                {filteredIssues.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center" id="admin-empty-state">
                    <AlertTriangle className="mx-auto h-12 w-12 text-slate-300" />
                    <h4 className="mt-4 text-sm font-bold text-slate-700">No tickets found matching filters</h4>
                    <p className="mt-1 text-xs text-slate-400">
                      Try resetting your administrative filters or log a new citizen report.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" id="admin-issues-grid">
                    {filteredIssues.map((issue) => (
                      <IssueCard
                        key={issue.id}
                        issue={issue}
                        role="admin"
                        onStatusChange={handleStatusChange}
                        onAddComment={handleAddComment}
                        onVotePoll={handleVotePoll}
                        currentUserName={userName}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer credit lines */}
      <footer className="border-t border-slate-200 bg-white py-6" id="app-footer">
        <div className="mx-auto max-w-7xl px-4 text-center text-xs text-slate-400 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© 2026 Community Connect AI Inc. All rights reserved.</p>
          <p className="font-mono tracking-wide text-[10px]">
            Community Collaboration Platform • Built with Gemini 3.5 Flash
          </p>
        </div>
      </footer>

      {/* SOS System Emergency Modal */}
      <SOSAlarmModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        currentUserName={userName}
      />
    </div>
  );
}
