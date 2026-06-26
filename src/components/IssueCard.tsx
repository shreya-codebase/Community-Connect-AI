import React from "react";
import { Issue, IssueStatus, IssueCriticality, IssueCategory, Comment } from "../types";
import { MapPin, User, Clock, ArrowRight, CheckCircle2, ShieldAlert, Camera, Sparkles, Send, MessageSquare, BarChart2, Shield } from "lucide-react";

interface IssueCardProps {
  key?: string;
  issue: Issue;
  role: "citizen" | "admin";
  onStatusChange: (id: string, nextStatus: IssueStatus, afterImage?: string, resolutionNote?: string) => void;
  onAddComment: (id: string, text: string, author: string, role: "citizen" | "admin") => void;
  onVotePoll: (id: string, option: IssueCriticality) => void;
  currentUserName: string;
}

export default function IssueCard({ issue, role, onStatusChange, onAddComment, onVotePoll, currentUserName }: IssueCardProps) {
  const [isResolving, setIsResolving] = React.useState(false);
  const [resolutionNote, setResolutionNote] = React.useState("");
  const [afterImage, setAfterImage] = React.useState("");
  const [useSampleAfter, setUseSampleAfter] = React.useState(false);

  // Poll & discussion states
  const [activeSubTab, setActiveSubTab] = React.useState<"poll" | "comments">("comments");
  const [newCommentText, setNewCommentText] = React.useState("");
  const [hasVotedLocally, setHasVotedLocally] = React.useState(false);

  // Status Badge Colors
  const getStatusBadge = (status: IssueStatus) => {
    switch (status) {
      case "Reported":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "In Progress":
        return "bg-amber-50 text-amber-700 border-amber-100 animate-pulse";
      case "Resolved":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
    }
  };

  // Criticality Urgency Badge Colors
  const getCriticalityBadge = (criticality: IssueCriticality) => {
    switch (criticality) {
      case "Critical":
        return "bg-rose-500 text-white border-rose-600 shadow-sm shadow-rose-100";
      case "High":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "Medium":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "Low":
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  // Category Icon Colors
  const getCategoryTheme = (category: IssueCategory) => {
    switch (category) {
      case "Road Damage":
        return "bg-amber-50 text-amber-800";
      case "Garbage":
        return "bg-emerald-50 text-emerald-800";
      case "Water Leakage":
        return "bg-blue-50 text-blue-800";
      case "Street Light":
        return "bg-yellow-50 text-yellow-800";
      case "Public Safety":
        return "bg-rose-50 text-rose-800";
      default:
        return "bg-slate-50 text-slate-800";
    }
  };

  // Handle uploading resolution photo via base64
  const handleAfterImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAfterImage(reader.result as string);
        setUseSampleAfter(false);
      };
      reader.readAsDataURL(file);
    }
  };

  // Fast preset After Images for convenient hackathon testing
  const selectSampleAfterImage = (url: string) => {
    setAfterImage(url);
    setUseSampleAfter(true);
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolutionNote.trim()) return;

    // Use a default beautiful resolved road/cleanup if none uploaded
    const finalAfterImage = afterImage || "https://images.unsplash.com/photo-1473163928189-364b2c4e1135?auto=format&fit=crop&q=80&w=800";
    onStatusChange(issue.id, "Resolved", finalAfterImage, resolutionNote.trim());
    setIsResolving(false);
    setResolutionNote("");
    setAfterImage("");
  };

  const formattedDate = new Date(issue.timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedResolvedDate = issue.resolvedAt ? new Date(issue.resolvedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }) : "";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md hover:border-slate-300 flex flex-col" id={`issue-card-${issue.id}`}>
      {/* Top Details Header */}
      <div className="p-5 border-b border-slate-100 flex-1" id="card-top-block">
        <div className="flex items-start justify-between gap-2" id="card-badge-row">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider font-mono border ${getCategoryTheme(issue.category)}`}>
              {issue.category}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${getStatusBadge(issue.status)}`}>
              {issue.status}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest ${getCriticalityBadge(issue.criticality)}`}>
              {issue.criticality}
            </span>
            <span className="text-[10px] font-bold text-slate-400 font-mono">
              #{issue.id}
            </span>
          </div>
        </div>

        {/* Location & Report Details */}
        <div className="mt-4 space-y-2" id="card-meta-details">
          <p className="text-sm font-semibold text-slate-800 leading-snug">{issue.description}</p>
          
          <div className="flex items-center gap-1.5 text-xs text-slate-500" id="meta-location">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate font-medium">{issue.location}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1" id="meta-reporter">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>Reported by: <strong className="text-slate-600">{issue.reporterName}</strong></span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </div>

        {/* AI Insight Drawer if available */}
        {issue.reasoning && (
          <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3.5 flex items-start gap-2.5 ring-2 ring-indigo-50/50 ring-offset-1" id="ai-insight-drawer">
            <Sparkles className="h-4 w-4 text-indigo-600 mt-0.5 shrink-0" />
            <p className="text-xs italic leading-relaxed text-slate-700">
              <strong className="not-italic text-xs font-bold text-slate-800 block mb-0.5">AI Analysis & Criticality Route:</strong>
              "{issue.reasoning}"
            </p>
          </div>
        )}
      </div>

      {/* Image Block: Before vs After comparisons */}
      <div className="bg-slate-50 p-4 border-t border-b border-slate-100" id="card-images-block">
        {issue.status === "Resolved" && issue.afterImage ? (
          <div className="space-y-3" id="transparency-comparison">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>Verification Comparison</span>
            </div>
            
            {/* Visual comparison stack: Before on top, After on bottom */}
            <div className="grid grid-cols-2 gap-2" id="comparison-side-by-side">
              {/* Before Section */}
              <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-200 aspect-[4/3] group" id="cmp-before">
                <img 
                  src={issue.beforeImage} 
                  alt="Before Repair" 
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 left-2 rounded bg-rose-600 px-1.5 py-0.5 text-[8px] font-bold tracking-widest text-white uppercase shadow-sm">
                  BEFORE
                </div>
              </div>

              {/* After Section */}
              <div className="relative rounded-lg overflow-hidden border border-emerald-200 bg-emerald-50 aspect-[4/3]" id="cmp-after">
                <img 
                  src={issue.afterImage} 
                  alt="After Repair" 
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 left-2 rounded bg-emerald-600 px-1.5 py-0.5 text-[8px] font-bold tracking-widest text-white uppercase shadow-sm">
                  AFTER REPAIR
                </div>
              </div>
            </div>

            {/* Resolution text block */}
            <div className="rounded-lg bg-emerald-50/50 border border-emerald-100/60 p-3" id="resolution-block">
              <p className="text-[11px] leading-relaxed text-emerald-900">
                <strong className="text-emerald-950 font-bold">Resolution Note:</strong> {issue.resolutionNote}
              </p>
              <span className="mt-1 block text-[10px] font-bold text-emerald-600/80 font-mono">
                Completed on {formattedResolvedDate}
              </span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2" id="comparison-unresolved-side-by-side">
            {/* Before Section */}
            <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-200 aspect-[4/3]" id="unresolved-cmp-before">
              <img 
                src={issue.beforeImage} 
                alt="Before Repair" 
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-2 left-2 rounded bg-slate-900/80 backdrop-blur-sm px-1.5 py-0.5 text-[8px] font-bold tracking-widest text-white uppercase shadow-sm">
                BEFORE
              </div>
            </div>

            {/* Pending Section */}
            {issue.status === "Reported" ? (
              <div className="rounded-lg border-2 border-dashed border-rose-200 bg-rose-50/20 flex flex-col items-center justify-center text-center p-3 aspect-[4/3]" id="unresolved-pending-box">
                <ShieldAlert className="w-6 h-6 text-rose-500 mb-1 animate-pulse" />
                <span className="text-[9px] font-bold text-rose-700 tracking-wider uppercase">PENDING REVIEW</span>
                <span className="text-[8px] text-rose-500 mt-0.5 leading-tight font-medium hidden sm:block">Awaiting Dispatch</span>
              </div>
            ) : (
              <div className="rounded-lg border-2 border-dashed border-amber-200 bg-amber-50/20 flex flex-col items-center justify-center text-center p-3 aspect-[4/3]" id="unresolved-inprogress-box">
                <Clock className="w-6 h-6 text-amber-500 mb-1" />
                <span className="text-[9px] font-bold text-amber-700 tracking-wider uppercase">ACTIVE WORK</span>
                <span className="text-[8px] text-amber-500 mt-0.5 leading-tight font-medium hidden sm:block">Crew Dispatched</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Admin Action Bar */}
      {role === "admin" && issue.status !== "Resolved" && (
        <div className="p-4 bg-slate-50 border-t border-slate-100" id="card-action-bar">
          {!isResolving ? (
            <div className="flex items-center gap-2" id="action-buttons-group">
              {issue.status === "Reported" && (
                <button
                  id={`btn-mark-inprogress-${issue.id}`}
                  onClick={() => onStatusChange(issue.id, "In Progress")}
                  className="flex-1 rounded-xl bg-amber-500 px-4 py-2 text-center text-xs font-bold text-white shadow-sm hover:bg-amber-600 transition-all flex items-center justify-center gap-1"
                >
                  <Clock className="h-3.5 w-3.5" />
                  Dispatch Work Crew (In Progress)
                </button>
              )}
              {issue.status === "In Progress" && (
                <button
                  id={`btn-mark-resolved-trigger-${issue.id}`}
                  onClick={() => setIsResolving(true)}
                  className="flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-center text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-all flex items-center justify-center gap-1"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark as Resolved & Upload Verification
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleResolveSubmit} className="space-y-3" id={`resolve-form-${issue.id}`}>
              <div id="resolution-inputs">
                <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1">
                  Resolution & Closeout Note *
                </label>
                <textarea
                  id={`input-resolution-note-${issue.id}`}
                  required
                  rows={2}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Describe the completed works, crews involved, and post-testing details..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Upload After Photo Option */}
              <div id="resolution-photo-field">
                <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1">
                  Verification Photo (After Repair)
                </label>
                <div className="flex flex-wrap gap-2 items-center">
                  <label className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer hover:bg-slate-50">
                    <Camera className="h-3.5 w-3.5" />
                    Upload Image
                    <input
                      id={`input-after-image-${issue.id}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAfterImageUpload}
                    />
                  </label>
                  
                  {/* Quick-select clean options for demo convenience */}
                  <button
                    id={`btn-use-clean-street-${issue.id}`}
                    type="button"
                    onClick={() => selectSampleAfterImage("https://images.unsplash.com/photo-1473163928189-364b2c4e1135?auto=format&fit=crop&q=80&w=800")}
                    className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition-all ${
                      afterImage === "https://images.unsplash.com/photo-1473163928189-364b2c4e1135?auto=format&fit=crop&q=80&w=800"
                        ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Use Clean Street Photo
                  </button>
                  <button
                    id={`btn-use-lit-bulb-${issue.id}`}
                    type="button"
                    onClick={() => selectSampleAfterImage("https://images.unsplash.com/photo-1509024640554-6cadab110330?auto=format&fit=crop&q=80&w=800")}
                    className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition-all ${
                      afterImage === "https://images.unsplash.com/photo-1509024640554-6cadab110330?auto=format&fit=crop&q=80&w=800"
                        ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Use Lit Light Photo
                  </button>
                </div>

                {/* Miniature Preview */}
                {afterImage && (
                  <div className="mt-2 relative h-12 w-20 rounded border overflow-hidden" id="after-mini-preview">
                    <img src={afterImage} alt="After Preview" className="h-full w-full object-cover" />
                    <button
                      id={`btn-clear-after-${issue.id}`}
                      type="button"
                      onClick={() => setAfterImage("")}
                      className="absolute top-0 right-0 bg-rose-600 text-white rounded-bl h-4 w-4 flex items-center justify-center text-[8px] font-bold"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex gap-2 justify-end pt-1" id="resolve-form-actions">
                <button
                  id={`btn-cancel-resolve-${issue.id}`}
                  type="button"
                  onClick={() => {
                    setIsResolving(false);
                    setResolutionNote("");
                    setAfterImage("");
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  id={`btn-submit-resolve-${issue.id}`}
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white shadow hover:bg-emerald-700 flex items-center gap-1"
                >
                  <Send className="h-3 w-3" />
                  Complete Verification
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Discussion & Community Feedback Panel */}
      <div className="border-t border-slate-100 bg-slate-50/50 p-4" id={`discussion-poll-panel-${issue.id}`}>
        {/* Toggle and Tab Headers */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3" id="panel-tabs">
          <div className="flex gap-3">
            <button
              id={`tab-comments-${issue.id}`}
              type="button"
              onClick={() => setActiveSubTab("comments")}
              className={`flex items-center gap-1.5 pb-1 text-xs font-bold transition-all border-b-2 ${
                activeSubTab === "comments"
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Comments ({(issue.comments || []).length})
            </button>
            <button
              id={`tab-poll-${issue.id}`}
              type="button"
              onClick={() => setActiveSubTab("poll")}
              className={`flex items-center gap-1.5 pb-1 text-xs font-bold transition-all border-b-2 ${
                activeSubTab === "poll"
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <BarChart2 className="h-3.5 w-3.5" />
              Community Urgency Poll
            </button>
          </div>
          <span className="text-[10px] font-bold uppercase text-slate-400 font-mono tracking-wider">
            Feedback Node
          </span>
        </div>

        {/* ACTIVE SUB-TAB: COMMENTS */}
        {activeSubTab === "comments" && (
          <div className="space-y-3" id="comments-sub-panel">
            {/* Scrollable Comments Feed */}
            <div className="max-h-48 overflow-y-auto space-y-2.5 pr-1" id="comments-feed">
              {(!issue.comments || issue.comments.length === 0) ? (
                <div className="py-6 text-center text-slate-400" id="empty-comments">
                  <p className="text-xs italic">No comments posted yet. Start the community or official staff conversation below!</p>
                </div>
              ) : (
                issue.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className={`p-2.5 rounded-xl text-xs leading-relaxed border ${
                      comment.role === "admin"
                        ? "bg-indigo-50/40 border-indigo-100/80 text-slate-800"
                        : "bg-white border-slate-150 text-slate-700"
                    }`}
                    id={`comment-bubble-${comment.id}`}
                  >
                    <div className="flex items-center justify-between mb-1" id="comment-bubble-header">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                        {comment.role === "admin" ? (
                          <span className="flex items-center gap-1 bg-indigo-100 text-indigo-800 text-[9px] px-1.5 py-0.5 rounded font-mono">
                            <Shield className="h-2.5 w-2.5" />
                            STAFF
                          </span>
                        ) : (
                          <span className="text-slate-600">{comment.author}</span>
                        )}
                        {comment.role === "admin" && <span className="text-indigo-950 font-semibold">{comment.author}</span>}
                      </div>
                      <span className="text-[9px] text-slate-400 font-medium">
                        {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap">{comment.text}</p>
                  </div>
                ))
              )}
            </div>

            {/* Post Comment Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCommentText.trim()) return;
                onAddComment(issue.id, newCommentText.trim(), currentUserName, role);
                setNewCommentText("");
              }}
              className="flex items-center gap-1.5 mt-2"
              id="comment-input-form"
            >
              <input
                id={`comment-input-${issue.id}`}
                type="text"
                required
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder={role === "admin" ? "Write an official response..." : "Add community feedback or details..."}
                className="flex-1 h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                id={`btn-submit-comment-${issue.id}`}
                type="submit"
                disabled={!newCommentText.trim()}
                className="h-8 w-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-all shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                title="Post Comment"
              >
                <Send className="h-3 w-3" />
              </button>
            </form>
          </div>
        )}

        {/* ACTIVE SUB-TAB: COMMUNITY POLL */}
        {activeSubTab === "poll" && (
          <div className="space-y-4" id="poll-sub-panel">
            {/* Poll stats display */}
            <div className="space-y-2.5" id="poll-stats-bars">
              <p className="text-[11px] text-slate-500 font-medium">
                Citizens submit votes to express their experience of this issue's priority. This community opinion directly assists the dispatch office.
              </p>
              
              {(() => {
                const poll = issue.poll || { lowVotes: 2, mediumVotes: 4, highVotes: 1, criticalVotes: 0 };
                const totalVotes = poll.lowVotes + poll.mediumVotes + poll.highVotes + poll.criticalVotes || 1;
                
                const options = [
                  { label: "Critical", count: poll.criticalVotes, color: "bg-rose-500", text: "text-rose-700" },
                  { label: "High", count: poll.highVotes, color: "bg-orange-500", text: "text-orange-700" },
                  { label: "Medium", count: poll.mediumVotes, color: "bg-amber-500", text: "text-amber-700" },
                  { label: "Low", count: poll.lowVotes, color: "bg-slate-400", text: "text-slate-600" },
                ];

                return (
                  <div className="space-y-2" id="poll-options-wrapper">
                    {options.map((opt) => {
                      const percentage = Math.round((opt.count / totalVotes) * 100);
                      return (
                        <div key={opt.label} className="space-y-0.5" id={`poll-opt-${opt.label}`}>
                          <div className="flex justify-between text-[11px] font-bold">
                            <span className={opt.text}>{opt.label}</span>
                            <span className="text-slate-500">{opt.count} votes ({percentage}%)</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div className={`${opt.color} h-2 rounded-full`} style={{ width: `${percentage}%` }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Voting Actions buttons */}
            {role === "citizen" ? (
              <div className="bg-white border border-slate-100 rounded-xl p-3" id="poll-voting-prompt">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                  Cast Your Opinion Vote
                </span>
                
                {hasVotedLocally ? (
                  <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Thank you! Your community urgency assessment has been recorded.
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-1.5" id="poll-buttons-grid">
                    {(["Low", "Medium", "High", "Critical"] as IssueCriticality[]).map((crit) => (
                      <button
                        key={crit}
                        id={`btn-vote-${crit}-${issue.id}`}
                        type="button"
                        onClick={() => {
                          onVotePoll(issue.id, crit);
                          setHasVotedLocally(true);
                        }}
                        className="bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-[10px] font-bold py-1 rounded transition-colors text-slate-700 hover:text-indigo-800 cursor-pointer"
                      >
                        {crit}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-lg bg-amber-50/50 border border-amber-100 p-2.5 text-center" id="poll-admin-view-info">
                <p className="text-[10px] text-amber-800 leading-normal font-medium">
                  <strong>Staff Dashboard Info:</strong> Public urgency polls are moderated and read-only for government accounts.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
