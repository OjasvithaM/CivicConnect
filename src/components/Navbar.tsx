/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  MapPin,
  FileText,
  Activity,
  History,
  Search,
  Languages,
  UserCheck,
  GraduationCap,
  Sparkles,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import { CivicUser, UserRole } from '../types';
import { DEMO_USERS } from '../services/civicDb';
import { Language, translations } from '../utils/translations';

interface NavbarProps {
  currentRole: UserRole;
  currentUser: CivicUser;
  onSelectRole: (role: UserRole) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  onOpenVivaModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  currentUser,
  onSelectRole,
  activeTab,
  onSelectTab,
  language,
  onToggleLanguage,
  onOpenVivaModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const t = translations[language];

  const roleLabels: Record<UserRole, { title: string; badgeColor: string }> = {
    citizen: { title: t.roleCitizen, badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    admin: { title: t.roleAdmin, badgeColor: 'bg-amber-100 text-amber-900 border-amber-300' },
    worker: { title: t.roleWorker, badgeColor: 'bg-blue-100 text-blue-900 border-blue-300' },
  };

  const navItems = [
    { id: 'overview', label: t.navHome, icon: Sparkles },
    { id: 'report', label: t.navReport, icon: FileText },
    { id: 'map', label: t.navMap, icon: MapPin },
    { id: 'civic-memory', label: t.navCivicMemory, icon: History },
    { id: 'impact', label: t.navImpact, icon: Activity },
    { id: 'track', label: t.navTrack, icon: Search },
    {
      id: currentRole === 'citizen' ? 'citizen-dash' : currentRole === 'admin' ? 'admin-dash' : 'worker-dash',
      label: `${roleLabels[currentRole].title} ${t.navDashboard}`,
      icon: UserCheck,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      {/* Top Banner: Civic Sense Identity & College Societal Project Badge */}
      <div className="bg-slate-950 px-4 py-1.5 text-xs border-b border-slate-800 flex flex-wrap items-center justify-between text-slate-300">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
            CS Engineering Societal Project
          </span>
          <span className="hidden sm:inline text-slate-400">
            Explainable AI • Civic Memory • Verified Proof of Resolution
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenVivaModal}
            className="flex items-center gap-1.5 text-amber-300 hover:text-amber-200 transition font-medium text-xs bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/30"
            title="Open Technical Viva & Project Evaluation Guide"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Viva Guide & Architecture</span>
          </button>
          <div className="flex items-center gap-1 bg-slate-800 px-2 py-0.5 rounded text-[11px] border border-slate-700">
            <Languages className="w-3 h-3 text-teal-400" />
            <button
              onClick={() => onToggleLanguage('en')}
              className={`px-1 rounded ${language === 'en' ? 'font-bold text-teal-300' : 'text-slate-400'}`}
            >
              EN
            </button>
            <span className="text-slate-600">|</span>
            <button
              onClick={() => onToggleLanguage('kn')}
              className={`px-1 rounded ${language === 'kn' ? 'font-bold text-teal-300' : 'text-slate-400'}`}
            >
              ಕನ್ನಡ
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectTab('overview')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <ShieldAlert className="w-6 h-6 text-slate-950 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white">AI CivicSense</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40">
                  Civic Memory v2.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-1">{t.tagline}</p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                    isActive
                      ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Role Switcher (Crucial for Demo/Viva) */}
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs text-left transition"
              aria-label="Switch User Role"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <div>
                <div className="text-[10px] text-slate-400 font-medium">Demo Persona:</div>
                <div className="font-semibold text-white flex items-center gap-1">
                  <span>{currentUser.name}</span>
                  <span className={`px-1.5 py-0.2 rounded text-[10px] border ${roleLabels[currentRole].badgeColor}`}>
                    {roleLabels[currentRole].title}
                  </span>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 ml-1" />
            </button>

            {roleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-2 py-1.5 border-b border-slate-800 mb-1">
                  <div className="text-[11px] font-semibold text-teal-300 uppercase tracking-wider">
                    Role-Based Access Control (RBAC)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Switch roles to evaluate distinct workflow capabilities:
                  </div>
                </div>

                {DEMO_USERS.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => {
                      onSelectRole(user.role);
                      setRoleDropdownOpen(false);
                      if (user.role === 'citizen') onSelectTab('citizen-dash');
                      if (user.role === 'admin') onSelectTab('admin-dash');
                      if (user.role === 'worker') onSelectTab('worker-dash');
                    }}
                    className={`w-full text-left p-2 rounded-lg flex items-start gap-2.5 transition text-xs ${
                      currentRole === user.role
                        ? 'bg-slate-800 border border-teal-500/40 text-white'
                        : 'hover:bg-slate-800/60 text-slate-300'
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center mt-0.5 text-[11px] font-bold text-teal-300">
                      {user.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">{user.name}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-medium border ${
                            roleLabels[user.role].badgeColor
                          }`}
                        >
                          {user.role}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{user.email}</div>
                      {user.department && (
                        <div className="text-[10px] text-teal-400/90 mt-0.5">{user.department}</div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Open Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-t border-slate-800 px-4 pt-2 pb-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-teal-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
