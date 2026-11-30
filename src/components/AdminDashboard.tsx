/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowUpDown,
  Filter,
  Download,
  Calendar,
  Send,
  Sliders,
  GitMerge,
  Search,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { CivicReport, CivicUser, PriorityBand } from '../types';
import { civicDb, DEPARTMENTS } from '../services/civicDb';
import { calculateAdminMetrics } from '../utils/civic-algorithms';
import { Language, translations } from '../utils/translations';

interface AdminDashboardProps {
  currentUser: CivicUser;
  language: Language;
  onInspectCase: (caseId: string) => void;
  onRefresh: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  language,
  onInspectCase,
  onRefresh,
}) => {
  const t = translations[language];
  const reports = civicDb.getReports();
  const metrics = calculateAdminMetrics(reports);

  // Modals & Action States
  const [selectedReportForAssign, setSelectedReportForAssign] = useState<CivicReport | null>(null);
  const [assignDeptId, setAssignDeptId] = useState(DEPARTMENTS[0].id);
  const [assignWorkerName, setAssignWorkerName] = useState(DEPARTMENTS[0].leadWorkerName);
  const [assignDeadlineDays, setAssignDeadlineDays] = useState(2);

  const [selectedReportForOverride, setSelectedReportForOverride] = useState<CivicReport | null>(null);
  const [overrideScore, setOverrideScore] = useState(75);
  const [overrideBand, setOverrideBand] = useState<PriorityBand>('high');
  const [overrideReason, setOverrideReason] = useState('Safety hazard adjacent to school zone verified by ward officer.');

  const [selectedReportForMerge, setSelectedReportForMerge] = useState<CivicReport | null>(null);
  const [mergeTargetCaseId, setMergeTargetCaseId] = useState('');

  // Queue Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredReports = reports.filter((r) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        r.caseId.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
    return true;
  });

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportForAssign) return;

    const dept = DEPARTMENTS.find((d) => d.id === assignDeptId);
    const deadline = new Date(Date.now() + assignDeadlineDays * 24 * 60 * 60 * 1000).toISOString();

    civicDb.assignReport(
      selectedReportForAssign.id,
      `worker-${assignDeptId}`,
      assignWorkerName,
      dept?.name || 'Municipal Works',
      deadline,
      currentUser
    );

    setSelectedReportForAssign(null);
    onRefresh();
  };

  const handleOverrideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportForOverride) return;

    civicDb.adminOverridePriority(
      selectedReportForOverride.id,
      overrideScore,
      overrideBand,
      overrideReason,
      currentUser
    );

    setSelectedReportForOverride(null);
    onRefresh();
  };

  const handleMergeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportForMerge || !mergeTargetCaseId.trim()) return;

    const target = civicDb.getReportById(mergeTargetCaseId);
    if (!target) {
      alert(`Master case ${mergeTargetCaseId} was not found.`);
      return;
    }

    civicDb.mergeDuplicateReport(selectedReportForMerge.id, target.id, currentUser);
    setSelectedReportForMerge(null);
    onRefresh();
  };

  const handleExportCsv = () => {
    const csvContent = civicDb.exportDataAsCsv();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ai_civicsense_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <span>Central Operations Control</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Administrator Operations & Triage Dashboard
          </h1>
          <p className="text-xs text-slate-400">
            Logged in as <strong>{currentUser.name}</strong> ({currentUser.department || 'Central BBMP Ops'})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition"
          >
            <Download className="w-4 h-4 text-teal-400" />
            <span>Export CSV Audit</span>
          </button>
          <button
            onClick={() => {
              civicDb.resetToDemoData();
              onRefresh();
            }}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs border border-slate-700 transition"
            title="Reset Database to Demonstration Seed Records"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Operational Metrics Cards (Directly Calculated from DB) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Total Cases</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{metrics.totalReports}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Stored in SQLite schema</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Open & Active</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{metrics.openCount}</div>
          <div className="text-[10px] text-amber-700 mt-0.5">Assigned / In Progress</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Overdue (&gt;5d)</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{metrics.overdueCount}</div>
          <div className="text-[10px] text-rose-700 mt-0.5">SLA escalation needed</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Awaiting Proof</div>
          <div className="text-2xl font-bold text-purple-600 mt-1">{metrics.awaitingVerificationCount}</div>
          <div className="text-[10px] text-purple-700 mt-0.5">Worker photos uploaded</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Verified Resolved</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{metrics.verifiedResolvedCount}</div>
          <div className="text-[10px] text-emerald-700 mt-0.5">Closure Rate: {metrics.verifiedClosureRate}%</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Repeat-Issue Rate</div>
          <div className="text-2xl font-bold text-indigo-600 mt-1">{metrics.repeatIssueRate}%</div>
          <div className="text-[10px] text-indigo-700 truncate mt-0.5" title={metrics.repeatIssueFormula}>
            {metrics.repeatIssueFormula}
          </div>
        </div>
      </div>

      {/* Operations Priority Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Table Filter Controls */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Case ID, title, or address..."
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="awaiting_verification">Awaiting Verification</option>
              <option value="verified_resolved">Verified Resolved</option>
              <option value="reopened">Reopened</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
            >
              <option value="all">All Categories</option>
              <option value="pothole">Potholes</option>
              <option value="garbage">Garbage</option>
              <option value="drainage">Drainage</option>
              <option value="streetlight">Streetlight</option>
              <option value="water_leakage">Water Leakage</option>
              <option value="public_infra">Public Infrastructure</option>
            </select>
          </div>
        </div>

        {/* Queue Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Case ID</th>
                <th className="px-4 py-3">Issue Title & Location</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Explainable Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Assigned Worker</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                    {report.caseId}
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <div className="font-semibold text-slate-900 line-clamp-1">{report.title}</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">{report.address}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap capitalize">
                    {report.category.replace('_', ' ')}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-black ${
                          report.priority.totalScore >= 80
                            ? 'text-rose-600'
                            : report.priority.totalScore >= 60
                            ? 'text-amber-600'
                            : 'text-slate-700'
                        }`}
                      >
                        {report.priority.totalScore}/100
                      </span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-bold uppercase ${
                          report.priority.priorityBand === 'critical'
                            ? 'bg-rose-100 text-rose-800'
                            : report.priority.priorityBand === 'high'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {report.priority.priorityBand}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                        report.status === 'verified_resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : report.status === 'awaiting_verification'
                          ? 'bg-purple-100 text-purple-800'
                          : report.status === 'in_progress'
                          ? 'bg-blue-100 text-blue-800'
                          : report.status === 'reopened'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {report.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-[11px]">
                    {report.assignedTo ? (
                      <div>
                        <div className="font-medium text-slate-800">{report.assignedTo.workerName}</div>
                        <div className="text-[10px] text-slate-500">{report.assignedTo.department}</div>
                      </div>
                    ) : (
                      <span className="text-amber-600 font-medium">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                    <button
                      onClick={() => onInspectCase(report.caseId)}
                      className="px-2.5 py-1 rounded bg-teal-50 text-teal-700 hover:bg-teal-100 font-medium transition"
                      title="Inspect Proof & Timeline"
                    >
                      View
                    </button>
                    <button
                      onClick={() => {
                        setSelectedReportForAssign(report);
                        setAssignWorkerName(
                          DEPARTMENTS.find((d) => d.categories.includes(report.category))?.leadWorkerName ||
                            'Ramesh Kumar'
                        );
                      }}
                      className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium transition"
                      title="Assign Field Worker"
                    >
                      Assign
                    </button>
                    <button
                      onClick={() => {
                        setSelectedReportForOverride(report);
                        setOverrideScore(report.priority.totalScore);
                        setOverrideBand(report.priority.priorityBand);
                      }}
                      className="px-2 py-1 rounded bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                      title="Override Priority Score"
                    >
                      Override
                    </button>
                    <button
                      onClick={() => setSelectedReportForMerge(report)}
                      className="px-2 py-1 rounded bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                      title="Link as Duplicate"
                    >
                      Merge
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assignment Modal */}
      {selectedReportForAssign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl max-w-md w-full space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-2">
              <div className="font-bold text-slate-900 text-sm">
                Assign Case: {selectedReportForAssign.caseId}
              </div>
              <button
                onClick={() => setSelectedReportForAssign(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Target Department:</label>
                <select
                  value={assignDeptId}
                  onChange={(e) => {
                    setAssignDeptId(e.target.value);
                    const d = DEPARTMENTS.find((dept) => dept.id === e.target.value);
                    if (d) setAssignWorkerName(d.leadWorkerName);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Assigned Field Worker:</label>
                <input
                  type="text"
                  value={assignWorkerName}
                  onChange={(e) => setAssignWorkerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Target SLA Turnaround:</label>
                <select
                  value={assignDeadlineDays}
                  onChange={(e) => setAssignDeadlineDays(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value={1}>24 Hours (Urgent Hazard)</option>
                  <option value={2}>48 Hours (Standard SLA)</option>
                  <option value={5}>5 Days (Scheduled Infrastructure)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReportForAssign(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold"
                >
                  Dispatch Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Priority Override Modal */}
      {selectedReportForOverride && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl max-w-md w-full space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-2">
              <div className="font-bold text-slate-900 text-sm">
                Administrative Priority Override
              </div>
              <button
                onClick={() => setSelectedReportForOverride(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <p className="text-slate-600">
              Responsible AI Transparency: Modifying the algorithmic score records your official justification in the immutable audit log.
            </p>

            <form onSubmit={handleOverrideSubmit} className="space-y-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">New Score (0 - 100):</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={overrideScore}
                  onChange={(e) => setOverrideScore(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">New Priority Band:</label>
                <select
                  value={overrideBand}
                  onChange={(e) => setOverrideBand(e.target.value as PriorityBand)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="low">Low (0-34)</option>
                  <option value="medium">Medium (35-59)</option>
                  <option value="high">High (60-79)</option>
                  <option value="critical">Critical (80-100)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Administrative Rationale:</label>
                <textarea
                  rows={3}
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReportForOverride(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  Save Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Merge Duplicate Modal */}
      {selectedReportForMerge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl max-w-md w-full space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-2">
              <div className="font-bold text-slate-900 text-sm">
                Merge Duplicate: {selectedReportForMerge.caseId}
              </div>
              <button
                onClick={() => setSelectedReportForMerge(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <p className="text-slate-600">
              Link this report as a duplicate to an existing master incident. Citizen endorsements and history will be consolidated.
            </p>

            <form onSubmit={handleMergeSubmit} className="space-y-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Master Case ID (e.g. CS-2026-BLR-0101):
                </label>
                <input
                  type="text"
                  value={mergeTargetCaseId}
                  onChange={(e) => setMergeTargetCaseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReportForMerge(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold"
                >
                  Confirm Merge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
