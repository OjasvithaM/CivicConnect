/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Activity,
  TrendingUp,
  BarChart3,
  Calendar,
  AlertTriangle,
  History,
  FileText,
  Download,
  Printer,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';
import { civicDb } from '../services/civicDb';
import { calculateAdminMetrics } from '../utils/civic-algorithms';
import { IssueCategory } from '../types';
import { Language, translations } from '../utils/translations';

interface ImpactAnalyticsProps {
  language: Language;
  onNavigateToCase: (caseId: string) => void;
}

export const ImpactAnalytics: React.FC<ImpactAnalyticsProps> = ({
  language,
  onNavigateToCase,
}) => {
  const t = translations[language];
  const reports = civicDb.getReports();
  const metrics = calculateAdminMetrics(reports);

  // Group by Category
  const categoryCounts: Record<string, { count: number; reopened: number }> = {};
  reports.forEach((r) => {
    const prev = categoryCounts[r.category] || { count: 0, reopened: 0 };
    prev.count += 1;
    if (r.reopenedCount > 0) prev.reopened += 1;
    categoryCounts[r.category] = prev;
  });

  // Calculate longest unresolved cases
  const openStatuses = ['submitted', 'under_review', 'assigned', 'in_progress', 'reopened'];
  const longestUnresolved = reports
    .filter((r) => openStatuses.includes(r.status))
    .map((r) => {
      const ageHours = (new Date().getTime() - new Date(r.createdAt).getTime()) / (1000 * 60 * 60);
      return { ...r, ageHours: Math.round(ageHours) };
    })
    .sort((a, b) => b.ageHours - a.ageHours)
    .slice(0, 4);

  // Reopened cases
  const reopenedCases = reports.filter((r) => r.reopenedCount > 0 || r.status === 'reopened');

  const handlePrint = () => {
    window.print();
  };

  const handleExportJson = () => {
    const data = civicDb.exportDataAsJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', `ai_civicsense_intelligence_report_${Date.now()}.json`);
    a.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 print:p-0 print:space-y-4">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
            <Activity className="w-4 h-4" />
            <span>Community Intelligence & Prevention</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Societal Impact & Municipal Prevention Report
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed">
            Data-driven intelligence translating historical civic defects into actionable municipal infrastructure policies, repeat-issue formulas, and accountability metrics.
          </p>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition"
          >
            <Printer className="w-4 h-4 text-teal-400" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition shadow"
          >
            <Download className="w-4 h-4" />
            <span>Export Full JSON</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid with Documented Formulas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Verified Resolution Rate
          </div>
          <div className="text-3xl font-black text-emerald-600">
            {metrics.verifiedClosureRate}%
          </div>
          <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
            <strong>Formula: </strong> (Verified Cases / Total Closed) × 100. Requires citizen sign-off.
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Repeat-Issue Rate
          </div>
          <div className="text-3xl font-black text-amber-500">
            {metrics.repeatIssueRate}%
          </div>
          <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
            <strong>Formula: </strong> {metrics.repeatIssueFormula}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Average Response Time
          </div>
          <div className="text-3xl font-black text-cyan-600">
            {metrics.avgResponseHours}h
          </div>
          <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
            Hours between citizen report and municipal department assignment.
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Average Resolution Time
          </div>
          <div className="text-3xl font-black text-indigo-600">
            {metrics.avgResolutionHours}h
          </div>
          <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
            Hours between report submission and photographic completion upload.
          </div>
        </div>
      </div>

      {/* Category Breakdown & Recurrence Chart */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-600" />
            <h2 className="font-bold text-sm text-slate-900">
              Civic Category Distribution & Recurrence Prevalence
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">Aggregated from active database</span>
        </div>

        <div className="space-y-3 pt-2">
          {Object.entries(categoryCounts).map(([cat, data]) => {
            const percentage = Math.round((data.count / reports.length) * 100);
            return (
              <div key={cat} className="space-y-1 text-xs">
                <div className="flex items-center justify-between font-semibold">
                  <span className="capitalize text-slate-800">{cat.replace('_', ' ')}</span>
                  <div className="flex items-center gap-3">
                    {data.reopened > 0 && (
                      <span className="text-rose-600 font-bold text-[11px]">
                        {data.reopened} reopened incidents
                      </span>
                    )}
                    <span className="text-slate-600">
                      {data.count} cases ({percentage}%)
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
                  <div
                    className="bg-teal-500 h-3 transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                  {data.reopened > 0 && (
                    <div
                      className="bg-rose-400 h-3"
                      style={{ width: `${(data.reopened / reports.length) * 100}%` }}
                      title="Reopened cases"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Grid: Longest Unresolved Cases & Reopened Disputes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Longest Unresolved Duration Cases */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3 text-xs">
          <div className="flex items-center justify-between border-b pb-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Clock className="w-4 h-4 text-rose-600" />
              <span>Areas with Longest Unresolved Duration</span>
            </div>
            <span className="text-[11px] text-slate-400">Aging escalation</span>
          </div>

          <div className="space-y-2.5">
            {longestUnresolved.map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 transition flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{r.caseId}</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                      {r.ageHours} hours active
                    </span>
                  </div>
                  <div className="font-semibold text-slate-800 mt-1 line-clamp-1">{r.title}</div>
                  <div className="text-[11px] text-slate-500 line-clamp-1">{r.address}</div>
                </div>

                <button
                  onClick={() => onNavigateToCase(r.caseId)}
                  className="px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 font-bold shrink-0 transition"
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Reopened Cases Post-Resolution */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3 text-xs">
          <div className="flex items-center justify-between border-b pb-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Cases Reopened After Resolution (Repair Failures)</span>
            </div>
            <span className="text-[11px] text-slate-400">
              {reopenedCases.length} disputed cases
            </span>
          </div>

          <div className="space-y-2.5">
            {reopenedCases.map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 hover:bg-amber-50 transition flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{r.caseId}</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-500 text-white">
                      Reopened {r.reopenedCount}x
                    </span>
                  </div>
                  <div className="font-semibold text-slate-800 mt-1 line-clamp-1">{r.title}</div>
                  <div className="text-[11px] text-amber-900 line-clamp-1">
                    {r.verification.disputeReason || 'Citizen disputed incomplete work.'}
                  </div>
                </div>

                <button
                  onClick={() => onNavigateToCase(r.caseId)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-bold shrink-0 hover:bg-amber-100 transition"
                >
                  Inspect
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Academic Citation & College Project Methodology Summary */}
      <div className="bg-slate-100 rounded-2xl p-6 border border-slate-300 text-slate-800 text-xs space-y-2">
        <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-teal-600" />
          <span>Academic Evaluation Note & Methodological Integrity</span>
        </div>
        <p className="leading-relaxed text-slate-600">
          In compliance with ethical computing guidelines, all repeat-issue metrics and priority classifications in AI CivicSense are calculated transparently using explicit formulas rather than black-box synthetic outputs. The platform avoids premature claims of civic improvement unless validated by multi-quarter before-and-after longitudinal data.
        </p>
      </div>
    </div>
  );
};
