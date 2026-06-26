import React from "react";
import { Wrench, User, Shield, LogOut, Bell } from "lucide-react";
import { UserRole } from "../types";

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  userName: string;
  setUserName: (name: string) => void;
  onLogout: () => void;
  onSOSClick: () => void;
}

export default function Navbar({ currentRole, onRoleChange, userName, setUserName, onLogout, onSOSClick }: NavbarProps) {
  const [isEditingName, setIsEditingName] = React.useState(false);
  const [tempName, setTempName] = React.useState(userName);

  const saveName = () => {
    if (tempName.trim()) {
      setUserName(tempName.trim());
      setIsEditingName(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md" id="app-header">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo and Title */}
        <div className="flex items-center gap-3" id="brand-logo-container">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200" id="brand-icon">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-1.5" id="brand-title">
              Community Connect <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-xs font-semibold text-indigo-700">AI</span>
            </h1>
            <p className="hidden text-[10px] font-medium text-slate-500 sm:block">Citizen-Government Bridge</p>
          </div>
        </div>

        {/* Navigation & Portal Toggle */}
        <div className="flex items-center gap-4" id="navigation-controls">
          <div className="flex rounded-lg bg-slate-100 p-1" id="portal-role-toggle">
            <button
              id="role-btn-citizen"
              onClick={() => onRoleChange("citizen")}
              className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all ${
                currentRole === "citizen"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Citizen Portal
            </button>
            <button
              id="role-btn-admin"
              onClick={() => onRoleChange("admin")}
              className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all ${
                currentRole === "admin"
                  ? "bg-slate-900 text-amber-400 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Portal
            </button>
          </div>

          {/* SOS System Alarm Bell Button */}
          <button
            id="btn-trigger-sos-alarm"
            type="button"
            onClick={onSOSClick}
            className="relative flex h-9 items-center gap-1.5 rounded-xl bg-rose-50 px-3 text-xs font-extrabold text-rose-600 border border-rose-200 hover:bg-rose-100 hover:border-rose-300 transition-all cursor-pointer shadow-sm shrink-0"
            title="Open Emergency SOS Dispatch Panel"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
            </span>
            <Bell className="h-4 w-4 text-rose-600" />
            <span className="text-[10px] tracking-wide uppercase font-black text-rose-700">SOS</span>
          </button>

          {/* User Settings Indicator */}
          <div className="hidden items-center gap-2 border-l border-slate-200 pl-4 sm:flex" id="user-profile-section">
            {currentRole === "citizen" ? (
              <div className="text-right" id="citizen-profile-view">
                <span className="block text-[10px] font-medium text-slate-400">Reporting as</span>
                {isEditingName ? (
                  <div className="flex items-center gap-1 mt-0.5">
                    <input
                      id="input-edit-username"
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveName()}
                      onBlur={saveName}
                      className="rounded border border-slate-300 px-1.5 py-0.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                      maxLength={20}
                      autoFocus
                    />
                  </div>
                ) : (
                  <button
                    id="btn-edit-username"
                    onClick={() => {
                      setTempName(userName);
                      setIsEditingName(true);
                    }}
                    className="group flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-indigo-600"
                  >
                    <span>{userName}</span>
                    <span className="text-[10px] text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity">(edit)</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="text-right" id="admin-profile-view">
                <span className="block text-[10px] font-medium text-amber-500 font-mono tracking-wider uppercase">Municipal Staff</span>
                <span className="text-xs font-semibold text-slate-800">Public Works Admin</span>
              </div>
            )}
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg text-white font-semibold ${
              currentRole === "citizen" ? "bg-indigo-100 text-indigo-700" : "bg-slate-900 text-amber-400"
            }`} id="user-avatar-circle">
              {currentRole === "citizen" ? (
                <span className="text-sm uppercase font-bold text-indigo-700">{userName.slice(0, 2)}</span>
              ) : (
                <Shield className="h-4 w-4" />
              )}
            </div>

            {/* Logout button */}
            <button
              id="btn-navbar-logout"
              onClick={onLogout}
              className="ml-2 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-100 transition-all cursor-pointer"
              title="Sign Out of Portal"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
