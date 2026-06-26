import React from "react";
import { Wrench, User, Shield, ArrowRight, Sparkles, CheckCircle, ShieldAlert, KeyRound } from "lucide-react";
import { UserRole } from "../types";

interface AuthScreenProps {
  onLoginSuccess: (role: UserRole, userName: string) => void;
  initialRole?: UserRole;
}

export default function AuthScreen({ onLoginSuccess, initialRole = "citizen" }: AuthScreenProps) {
  const [activeTab, setActiveTab] = React.useState<UserRole>(initialRole);
  
  // Citizen states
  const [citizenName, setCitizenName] = React.useState("");
  const [citizenDistrict, setCitizenDistrict] = React.useState("Central District");
  const [isRegistering, setIsRegistering] = React.useState(false);
  const [citizenEmail, setCitizenEmail] = React.useState("");
  const [citizenPassword, setCitizenPassword] = React.useState("");

  // Admin states
  const [adminEmail, setAdminEmail] = React.useState("admin@municipal.gov");
  const [adminPassword, setAdminPassword] = React.useState("passcode");
  const [adminError, setAdminError] = React.useState<string | null>(null);

  // Success messages
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const handleCitizenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!citizenName.trim()) return;

    setSuccessMsg(isRegistering ? "Registration successful! Redirecting..." : "Welcome back! Redirecting...");
    
    setTimeout(() => {
      onLoginSuccess("citizen", citizenName.trim());
    }, 1200);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);

    // Simple robust municipal credential validation
    if (adminEmail === "admin@municipal.gov" && adminPassword === "passcode") {
      setSuccessMsg("Admin authentication verified! Loading operational queue...");
      setTimeout(() => {
        onLoginSuccess("admin", "Public Works Admin");
      }, 1200);
    } else {
      setAdminError("Invalid administrator credentials. Hint: use default 'admin@municipal.gov' and password 'passcode' for demo access.");
    }
  };

  const loadPresetCitizen = (name: string, email: string) => {
    setCitizenName(name);
    setCitizenEmail(email);
    setCitizenPassword("password123");
    setIsRegistering(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans" id="auth-screen-container">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center" id="auth-header">
        {/* Brand Logo */}
        <div className="flex justify-center" id="auth-logo">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-150">
            <Wrench className="h-6 w-6" />
          </div>
        </div>
        
        <h2 className="mt-6 font-display text-3xl font-extrabold text-slate-900 tracking-tight" id="auth-main-title">
          Community Connect <span className="text-indigo-600">AI</span>
        </h2>
        <p className="mt-1.5 text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">
          Citizen-Government Bridge Platform
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md" id="auth-card-wrapper">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-slate-100 sm:px-10" id="auth-card">
          
          {/* Dual Portal Tabs Selector */}
          <div className="flex rounded-xl bg-slate-100 p-1 mb-8" id="auth-role-tabs">
            <button
              id="auth-tab-citizen"
              type="button"
              onClick={() => {
                setActiveTab("citizen");
                setSuccessMsg(null);
                setAdminError(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-all ${
                activeTab === "citizen"
                  ? "bg-white text-indigo-700 shadow-md"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <User className="h-4 w-4" />
              Citizen Portal
            </button>
            <button
              id="auth-tab-admin"
              type="button"
              onClick={() => {
                setActiveTab("admin");
                setSuccessMsg(null);
                setAdminError(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-all ${
                activeTab === "admin"
                  ? "bg-slate-900 text-amber-400 shadow-md"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Shield className="h-4 w-4" />
              Admin Portal
            </button>
          </div>

          {/* Success Notification */}
          {successMsg && (
            <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-100 p-4 flex items-center gap-3 animate-pulse" id="auth-success-alert">
              <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
              <p className="text-xs font-semibold text-emerald-800">{successMsg}</p>
            </div>
          )}

          {/* CITIZEN LOGIN / REGISTER FORM */}
          {activeTab === "citizen" && (
            <div className="space-y-6" id="citizen-auth-flow">
              <div id="citizen-flow-title">
                <h3 className="text-base font-extrabold text-slate-800">
                  {isRegistering ? "Create your Civic Account" : "Sign in to Community Connect"}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {isRegistering 
                    ? "Register to log local issues, upload proof of damage, and track progress." 
                    : "Lodge pothole, streetlight, garbage, and other community issues."}
                </p>
              </div>

              <form onSubmit={handleCitizenSubmit} className="space-y-4" id="citizen-auth-form">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Your Full Name *
                  </label>
                  <input
                    id="citizen-login-name"
                    type="text"
                    required
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    id="citizen-login-email"
                    type="email"
                    value={citizenEmail}
                    onChange={(e) => setCitizenEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    District / Ward
                  </label>
                  <select
                    id="citizen-login-district"
                    value={citizenDistrict}
                    onChange={(e) => setCitizenDistrict(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Central District">Central District</option>
                    <option value="Oakridge North">Oakridge North</option>
                    <option value="Broadway Crossing">Broadway Crossing</option>
                    <option value="Maple Cul-de-sac">Maple Cul-de-sac</option>
                  </select>
                </div>

                <button
                  id="btn-citizen-auth-submit"
                  type="submit"
                  disabled={!citizenName.trim()}
                  className={`w-full h-10 rounded-xl bg-indigo-600 text-xs font-bold text-white shadow shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 ${
                    !citizenName.trim() && "opacity-50 cursor-not-allowed"
                  }`}
                >
                  <span>{isRegistering ? "Complete Sign Up" : "Secure Sign In"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Toggle Registering mode */}
              <div className="text-center border-t border-slate-100 pt-4" id="citizen-auth-toggle-panel">
                <button
                  id="btn-toggle-register"
                  type="button"
                  onClick={() => setIsRegistering(!isRegistering)}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  {isRegistering ? "Already have an account? Sign In" : "New to Community Connect? Create a Citizen Account"}
                </button>
              </div>

              {/* Demo Accounts Presets */}
              <div className="rounded-xl bg-indigo-50/50 border border-indigo-100/60 p-4" id="preset-citizen-box">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block mb-2 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  Quick Presets (Hackathon Evaluator Accounts)
                </span>
                <div className="grid grid-cols-2 gap-2" id="preset-citizen-grid">
                  <button
                    id="btn-preset-sarah"
                    type="button"
                    onClick={() => loadPresetCitizen("Sarah Jenkins", "sarah@example.com")}
                    className="bg-white border border-slate-200 text-[11px] font-bold py-1.5 px-2.5 rounded-lg text-slate-700 hover:bg-indigo-50 transition-colors text-left"
                  >
                    Sarah Jenkins
                    <span className="block text-[9px] font-medium text-slate-400">Oakridge</span>
                  </button>
                  <button
                    id="btn-preset-michael"
                    type="button"
                    onClick={() => loadPresetCitizen("Michael Chen", "chen@example.com")}
                    className="bg-white border border-slate-200 text-[11px] font-bold py-1.5 px-2.5 rounded-lg text-slate-700 hover:bg-indigo-50 transition-colors text-left"
                  >
                    Michael Chen
                    <span className="block text-[9px] font-medium text-slate-400">Broadway</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ADMIN LOGIN FORM */}
          {activeTab === "admin" && (
            <div className="space-y-6" id="admin-auth-flow">
              <div id="admin-flow-title">
                <h3 className="text-base font-extrabold text-slate-900">
                  Municipal Admin Portal
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Access restricted to verified Public Works, Sanitation, and Public Safety dispatcher accounts.
                </p>
              </div>

              {/* Error messages */}
              {adminError && (
                <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 flex items-start gap-2.5" id="admin-error-alert">
                  <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] font-medium text-rose-800 leading-normal">{adminError}</p>
                </div>
              )}

              <form onSubmit={handleAdminSubmit} className="space-y-4" id="admin-auth-form">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Municipal Staff Email *
                  </label>
                  <input
                    id="admin-login-email"
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex justify-between">
                    <span>Secure Passcode *</span>
                    <span className="text-[10px] text-amber-600 lowercase font-medium">demo key: "passcode"</span>
                  </label>
                  <div className="relative" id="admin-password-wrapper">
                    <input
                      id="admin-login-password"
                      type="password"
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-xs text-slate-800 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                    <KeyRound className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                <button
                  id="btn-admin-auth-submit"
                  type="submit"
                  className="w-full h-10 rounded-xl bg-slate-900 text-xs font-bold text-amber-400 shadow shadow-slate-900/10 hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  <Shield className="h-4 w-4 text-amber-400" />
                  <span>Verify Municipal Access</span>
                </button>
              </form>

              {/* Security Banner info */}
              <div className="rounded-lg bg-amber-50/50 border border-amber-100 p-3.5 text-center" id="admin-security-banner">
                <p className="text-[10px] leading-relaxed text-amber-800 font-medium">
                  <strong>Hackathon Demo Node:</strong> You can sign in instantly using the prefilled staff account. Try marking issues as In Progress or uploading After Repair photos!
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
