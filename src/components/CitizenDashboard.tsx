/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  FileText,
  ThumbsUp,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
  Plus,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { CivicReport, CivicUser } from '../types';
import { civicDb } from '../services/civicDb';
import { Language, translations } from '../utils/translations';

interface CitizenDashboardProps {
  currentUser: CivicUser;
  language: Language;
  onInspectCase: (caseId: string) => void;
  onNavigateToReport: () => void;
}

export const CitizenDashboard: React.FC<CitizenDashboardProps> = ({
  currentUser,
  language,
  onInspectCase,
  onNavigateToReport,
}) => {
  const t = translations[language];
  const allReports = civicDb.getReports();

  // Reports submitted by this citizen
  const myReports = allReports.filter((r) => r.reportedBy.id === currentUser.id);

  // Reports this citizen has supported / upvoted
  const supportedReports = allReports.filter((r) =>
    r.supportedByUserIds.includes(currentUser.id)
  );

  // Reports awaiting verification (where citizen can inspect proof!)
  const awaitingVerification = allReports.filter(
    (r) => r.status === 'awaiting_verification'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <span>Verified Citizen Portal</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-xs text-slate-400">
            Resident of {currentUser.ward || 'Ward 112, Bengaluru'} • Participatory Civic Guardian
          </p>
        </div>

        <button
          onClick={onNavigateToReport}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-teal-500/25 transition active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Report New Problem</span>
        </button>
      </div>

      {/* Awaiting Citizen Verification Banner if cases need sign-off */}
      {awaitingVerification.length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-purple-950 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Pending Citizen Resolution Verifications ({awaitingVerification.length})</span>
            </div>
            <span className="text-[11px] text-purple-700 font-medium">
              Field worker uploaded proof — confirm or dispute!
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {awaitingVerification.map((rep) => (
              <div
                key={rep.id}
                className="bg-white p-3.5 rounded-xl border border-purple-200 shadow-sm flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-mono font-bold text-purple-900">{rep.caseId}</div>
                  <div className="font-semibold text-slate-800 line-clamp-1">{rep.title}</div>
                  <div className="text-[11px] text-slate-500 line-clamp-1">{rep.address}</div>
                </div>

                <button
                  onClick={() => onInspectCase(rep.caseId)}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow transition shrink-0 ml-3"
                >
                  Inspect Proof
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid: My Reports & Supported Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Submitted Reports */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 text-xs">
          <div className="flex items-center justify-between border-b pb-2">
            <div className="font-bold text-slate-800 uppercase tracking-wider">
              My Submitted Reports ({myReports.length})
            </div>
            <span className="text-[11px] text-slate-400">Tracked in database</span>
          </div>

          {myReports.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <div>You haven’t submitted any reports yet.</div>
            </div>
          ) : (
            <div className="space-y-3">
              {myReports.map((report) => (
                <div
                  key={report.id}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-900">{report.caseId}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                        report.status === 'verified_resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : report.status === 'awaiting_verification'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {report.status.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-800 line-clamp-1">{report.title}</h3>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{report.address}</p>

                  <div className="pt-2 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">
                      Submitted: {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => onInspectCase(report.caseId)}
                      className="flex items-center gap-1 text-teal-700 hover:text-teal-900 font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Track Progress</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Community Issues I Supported */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 text-xs">
          <div className="flex items-center justify-between border-b pb-2">
            <div className="font-bold text-slate-800 uppercase tracking-wider">
              Issues Supported by Me ({supportedReports.length})
            </div>
            <span className="text-[11px] text-slate-400">Crowdsourced consensus</span>
          </div>

          <div className="space-y-3">
            {supportedReports.map((report) => (
              <div
                key={report.id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-900">{report.caseId}</span>
                  <div className="flex items-center gap-1 text-teal-700 font-semibold">
                    <ThumbsUp className="w-3 h-3" />
                    <span>{report.supportVotes} votes</span>
                  </div>
                </div>

                <h3 className="font-bold text-slate-800 line-clamp-1">{report.title}</h3>
                <p className="text-[11px] text-slate-500 line-clamp-1">{report.address}</p>

                <div className="pt-2 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 capitalize">
                    Status: {report.status.replace('_', ' ')}
                  </span>
                  <button
                    onClick={() => onInspectCase(report.caseId)}
                    className="flex items-center gap-1 text-teal-700 hover:text-teal-900 font-bold"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Case</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
