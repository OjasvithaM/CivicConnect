/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MapPin,
  Calendar,
  ThumbsUp,
  FileCheck,
  History,
  ShieldAlert,
  ArrowRight,
  Eye,
} from 'lucide-react';
import { CivicReport, CivicUser } from '../types';
import { civicDb } from '../services/civicDb';
import { Language, translations } from '../utils/translations';

interface CaseTrackerProps {
  initialCaseId?: string;
  currentUser: CivicUser;
  language: Language;
  onOpenProofModal: (report: CivicReport) => void;
  onNavigateToCivicMemory: () => void;
}

export const CaseTracker: React.FC<CaseTrackerProps> = ({
  initialCaseId,
  currentUser,
  language,
  onOpenProofModal,
  onNavigateToCivicMemory,
}) => {
  const t = translations[language];
  const [searchInput, setSearchInput] = useState(initialCaseId || 'CS-2026-BLR-0101');
  const [currentReport, setCurrentReport] = useState<CivicReport | null>(() => {
    return civicDb.getReportById(initialCaseId || 'CS-2026-BLR-0101') || civicDb.getReports()[0] || null;
  });
  const [searchError, setSearchError] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    const found = civicDb.getReportById(searchInput.trim());
    if (found) {
      setCurrentReport(found);
    } else {
      setSearchError(`Case ID "${searchInput}" not found. Try CS-2026-BLR-0101 or CS-2026-BLR-0102.`);
    }
  };

  const handleUpvote = () => {
    if (!currentReport) return;
    civicDb.voteSupport(currentReport.id, currentUser.id);
    const updated = civicDb.getReportById(currentReport.id);
    if (updated) setCurrentReport({ ...updated });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm space-y-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
            Real-Time Case Intelligence & Proof Audit
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
            Track Incident Case & Inspect Evidence
          </h1>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.searchCasePlaceholder}
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow transition cursor-pointer"
          >
            {t.trackButton}
          </button>
        </form>

        {/* Quick Suggestion Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
          <span>Quick Demo Cases:</span>
          {['CS-2026-BLR-0101', 'CS-2026-BLR-0102', 'CS-2026-BLR-0103', 'CS-2026-BLR-0105'].map((id) => (
            <button
              key={id}
              onClick={() => {
                setSearchInput(id);
                const found = civicDb.getReportById(id);
                if (found) setCurrentReport(found);
              }}
              className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-[10px] border border-slate-200"
            >
              {id}
            </button>
          ))}
        </div>

        {searchError && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-xs border border-rose-200">
            {searchError}
          </div>
        )}
      </div>

      {/* Case Details Card */}
      {currentReport && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-6 p-6">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">
                  {currentReport.caseId}
                </span>
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase bg-teal-100 text-teal-800">
                  {currentReport.category.replace('_', ' ')}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-2">
                {currentReport.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleUpvote}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  currentReport.supportedByUserIds.includes(currentUser.id)
                    ? 'bg-teal-50 border-teal-400 text-teal-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                title="Support this report to accelerate priority"
              >
                <ThumbsUp className="w-3.5 h-3.5 text-teal-600" />
                <span>{currentReport.supportVotes} Citizen Endorsements</span>
              </button>

              <button
                onClick={() => onOpenProofModal(currentReport)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow transition cursor-pointer"
              >
                <FileCheck className="w-4 h-4" />
                <span>Inspect Proof of Resolution</span>
              </button>
            </div>
          </div>

          {/* Stepper Lifecycle */}
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              Verification Lifecycle:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              {[
                { key: 'submitted', label: '1. Submitted' },
                { key: 'assigned', label: '2. Assigned' },
                { key: 'in_progress', label: '3. In Progress' },
                { key: 'awaiting_verification', label: '4. Awaiting Proof' },
                { key: 'verified_resolved', label: '5. Verified Resolved' },
              ].map((stage, idx) => {
                const isCurrent = currentReport.status === stage.key;
                const isPassed =
                  (currentReport.status === 'verified_resolved') ||
                  (currentReport.status === 'awaiting_verification' && idx < 4) ||
                  (currentReport.status === 'in_progress' && idx < 3) ||
                  (currentReport.status === 'assigned' && idx < 2);

                return (
                  <div
                    key={stage.key}
                    className={`p-2 rounded-xl text-center border font-medium ${
                      isCurrent
                        ? 'bg-teal-500 text-slate-950 font-bold border-teal-600 shadow-sm'
                        : isPassed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}
                  >
                    {stage.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Photos Side-by-Side Sneak Peek */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 p-3 space-y-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-100 text-rose-800">
                Initial Complaint Photo
              </span>
              <img
                src={currentReport.media.beforePhotoUrl}
                alt="Before"
                className="w-full h-40 object-cover rounded-xl"
              />
              <p className="text-[11px] text-slate-600 line-clamp-1">
                {currentReport.media.beforePhotoCaption || currentReport.description}
              </p>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 p-3 space-y-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                Resolution After Photo
              </span>
              {currentReport.media.afterPhotoUrl ? (
                <img
                  src={currentReport.media.afterPhotoUrl}
                  alt="After"
                  className="w-full h-40 object-cover rounded-xl"
                />
              ) : (
                <div className="w-full h-40 rounded-xl bg-slate-200 flex flex-col items-center justify-center text-slate-400">
                  <Clock className="w-6 h-6 mb-1 opacity-50" />
                  <span className="text-[11px]">Awaiting worker completion upload</span>
                </div>
              )}
              <p className="text-[11px] text-slate-600 line-clamp-1">
                {currentReport.media.workerNotes || 'In repair pipeline'}
              </p>
            </div>
          </div>

          {/* Explainable Priority Breakdown */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="font-bold text-teal-300 uppercase tracking-wider text-[11px]">
                Explainable Priority Algorithm
              </div>
              <div className="font-black text-base">
                {currentReport.priority.totalScore}/100 [{currentReport.priority.priorityBand.toUpperCase()}]
              </div>
            </div>

            <p className="text-slate-300 text-[11px]">
              {currentReport.priority.summaryExplanation}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
              <div className="bg-slate-800 p-2 rounded-lg">
                <span className="text-slate-400">Safety Factor: </span>
                <span className="font-bold text-white">
                  {currentReport.priority.factors.safetyImpact}/25
                </span>
              </div>
              <div className="bg-slate-800 p-2 rounded-lg">
                <span className="text-slate-400">Severity: </span>
                <span className="font-bold text-white">
                  {currentReport.priority.factors.severity}/20
                </span>
              </div>
              <div className="bg-slate-800 p-2 rounded-lg">
                <span className="text-slate-400">Aging Factor: </span>
                <span className="font-bold text-white">
                  {currentReport.priority.factors.timeUnresolvedHours}/15
                </span>
              </div>
              <div className="bg-slate-800 p-2 rounded-lg">
                <span className="text-slate-400">Civic Recurrence: </span>
                <span className="font-bold text-amber-300">
                  {currentReport.priority.factors.recurrenceHistory}/15
                </span>
              </div>
            </div>
          </div>

          {/* Civic Memory Banner if recurring */}
          {currentReport.priority.factors.recurrenceHistory >= 10 && (
            <div className="bg-amber-50 rounded-2xl p-4 border border-amber-300 flex items-center justify-between gap-3 text-xs text-amber-950">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-amber-700 shrink-0" />
                <div>
                  <div className="font-bold">Civic Memory Recurring Hotspot Alert</div>
                  <div className="text-[11px] text-amber-800">
                    This location has experienced multiple repair failures. Inspect root-cause engineering recommendations.
                  </div>
                </div>
              </div>
              <button
                onClick={onNavigateToCivicMemory}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold shrink-0 transition"
              >
                View History
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
