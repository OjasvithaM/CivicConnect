/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  X,
  History,
  FileCheck,
  Calendar,
  User,
  ShieldCheck,
  Star,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { CivicReport, CivicUser } from '../types';
import { civicDb } from '../services/civicDb';
import { Language, translations } from '../utils/translations';

interface ProofOfResolutionModalProps {
  report: CivicReport;
  currentUser: CivicUser;
  language: Language;
  onClose: () => void;
  onReportUpdated: (updatedReport: CivicReport) => void;
}

export const ProofOfResolutionModal: React.FC<ProofOfResolutionModalProps> = ({
  report,
  currentUser,
  language,
  onClose,
  onReportUpdated,
}) => {
  const t = translations[language];

  const [confirmFeedback, setConfirmFeedback] = useState('Satisfactory repair verified on ground.');
  const [rating, setRating] = useState(5);
  const [disputeReason, setDisputeReason] = useState('');
  const [isDisputing, setIsDisputing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const isAwaitingVerification = report.status === 'awaiting_verification';
  const isAlreadyResolved = report.status === 'verified_resolved';
  const isDisputed = report.status === 'reopened' && report.verification?.status === 'disputed';

  const handleConfirm = () => {
    setIsProcessing(true);
    setErrorMessage('');
    try {
      const updated = civicDb.verifyResolution(
        report.id,
        'verified_resolved',
        currentUser,
        confirmFeedback,
        rating
      );
      if (updated) {
        onReportUpdated(updated);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to verify resolution.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDispute = () => {
    if (!disputeReason.trim() || disputeReason.length < 5) {
      setErrorMessage('Please state the specific reason for disputing this resolution.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage('');
    try {
      const updated = civicDb.verifyResolution(
        report.id,
        'disputed',
        currentUser,
        disputeReason.trim()
      );
      if (updated) {
        onReportUpdated(updated);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to reopen case.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <FileCheck className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-teal-300">
                  {report.caseId}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-slate-300 border border-slate-700">
                  {report.category.replace('_', ' ')}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white line-clamp-1">
                {report.title}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Status Lifecycle Indicator */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              Lifecycle Progress Stage:
            </div>
            <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 text-[11px]">
              {[
                { key: 'submitted', label: '1. Submitted' },
                { key: 'assigned', label: '2. Assigned' },
                { key: 'in_progress', label: '3. In Progress' },
                { key: 'awaiting_verification', label: '4. Awaiting Proof' },
                { key: 'verified_resolved', label: '5. Verified Resolved' },
              ].map((stage, idx) => {
                const isCurrent = report.status === stage.key;
                const isPassed =
                  (report.status === 'verified_resolved') ||
                  (report.status === 'awaiting_verification' && idx < 4) ||
                  (report.status === 'in_progress' && idx < 3) ||
                  (report.status === 'assigned' && idx < 2);

                return (
                  <div
                    key={stage.key}
                    className={`flex-1 min-w-[110px] text-center px-2 py-1.5 rounded-lg border font-medium ${
                      isCurrent
                        ? 'bg-teal-500 text-slate-950 font-bold border-teal-600 shadow-sm'
                        : isPassed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-slate-400 border-slate-200'
                    }`}
                  >
                    {stage.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Side-by-Side Photographic Proof (Before vs After) */}
          <div>
            <div className="text-xs font-bold text-slate-900 mb-2 flex items-center justify-between">
              <span>Side-by-Side Resolution Evidence:</span>
              <span className="text-[11px] text-slate-500 font-normal">
                Audited against initial citizen report
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Before Photo */}
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-100 text-rose-800">
                    {t.beforePhoto}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-black/5 aspect-video flex items-center justify-center">
                  <img
                    src={report.media.beforePhotoUrl}
                    alt="Before Repair"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[11px] text-slate-600 line-clamp-2">
                  {report.media.beforePhotoCaption || report.description}
                </p>
                <div className="text-[10px] text-slate-500">
                  Reported by: <strong>{report.reportedBy.name}</strong>
                </div>
              </div>

              {/* After Photo */}
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                    {t.afterPhoto}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {report.media.afterPhotoSubmittedAt
                      ? new Date(report.media.afterPhotoSubmittedAt).toLocaleDateString()
                      : 'Not submitted yet'}
                  </span>
                </div>
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-black/5 aspect-video flex items-center justify-center">
                  {report.media.afterPhotoUrl ? (
                    <img
                      src={report.media.afterPhotoUrl}
                      alt="After Repair"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 text-slate-400">
                      <Clock className="w-8 h-8 mx-auto mb-1 opacity-50" />
                      <div>Awaiting field worker repair & photo upload</div>
                    </div>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 line-clamp-2">
                  {report.media.afterPhotoCaption ||
                    report.media.workerNotes ||
                    'Work in progress by department engineering team.'}
                </p>
                <div className="text-[10px] text-slate-500">
                  Worker:{' '}
                  <strong>
                    {report.media.afterPhotoSubmittedBy ||
                      report.assignedTo?.workerName ||
                      'Field Team'}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Worker Completion Notes */}
          {report.media.workerNotes && (
            <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 space-y-1">
              <div className="font-bold text-blue-900 text-xs">
                Field Engineer Work Notes:
              </div>
              <p className="text-blue-800 text-[11px] leading-relaxed">
                {report.media.workerNotes}
              </p>
            </div>
          )}

          {/* Verification Status Banner if already verified or disputed */}
          {isAlreadyResolved && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 text-emerald-950 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Citizen Resolution Verified & Signed Off</span>
                </div>
                {report.verification.rating && (
                  <div className="flex text-amber-500">
                    {'★'.repeat(report.verification.rating)}
                  </div>
                )}
              </div>
              <p className="text-[11px] text-emerald-800">
                Verified by: <strong>{report.verification.verifiedBy}</strong> on{' '}
                {new Date(report.verification.verifiedAt || '').toLocaleString()}.
              </p>
              {report.verification.citizenFeedback && (
                <div className="text-[11px] italic bg-white/70 p-2 rounded-lg border border-emerald-200">
                  "{report.verification.citizenFeedback}"
                </div>
              )}
            </div>
          )}

          {isDisputed && (
            <div className="bg-rose-50 border border-rose-300 rounded-2xl p-4 text-rose-950 space-y-1">
              <div className="flex items-center gap-2 font-bold text-rose-900">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>Resolution Disputed - Case Reopened & Escalated</span>
              </div>
              <p className="text-[11px] text-rose-800">
                Dispute Reason: "{report.verification.disputeReason}"
              </p>
            </div>
          )}

          {/* Interactive Verification Actions (for Citizen or Reviewer when Awaiting Verification) */}
          {isAwaitingVerification && (
            <div className="bg-slate-50 border border-slate-300 rounded-2xl p-4 space-y-4">
              <div className="font-bold text-slate-900 text-sm flex items-center justify-between">
                <span>Citizen / Reviewer Verification Decision:</span>
                <span className="text-[11px] text-teal-700 bg-teal-100 px-2 py-0.5 rounded font-mono">
                  Role: {currentUser.role.toUpperCase()}
                </span>
              </div>

              {!isDisputing ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Verification Feedback / Sign-Off Note:
                    </label>
                    <input
                      type="text"
                      value={confirmFeedback}
                      onChange={(e) => setConfirmFeedback(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                      placeholder="e.g. Satisfactory repair, verified on ground."
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-600">Citizen Satisfaction Rating:</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setRating(star)}
                          className={`text-lg transition ${
                            star <= rating ? 'text-amber-500 scale-110' : 'text-slate-300'
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      onClick={handleConfirm}
                      disabled={isProcessing}
                      className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition active:scale-95 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t.confirmResolution}</span>
                    </button>

                    <button
                      onClick={() => setIsDisputing(true)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-rose-100 text-rose-800 font-semibold text-xs transition cursor-pointer"
                    >
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span>Dispute Evidence / Work Incomplete</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 p-3 bg-rose-50/70 border border-rose-200 rounded-xl">
                  <div className="font-bold text-rose-900 text-xs">
                    Dispute Reason (Will reopen case and escalate priority to municipal admin):
                  </div>
                  <textarea
                    rows={3}
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    placeholder="e.g. Water is still leaking beneath the patch or rubble was left uncleaned..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-rose-300 bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                    required
                  />

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleDispute}
                      disabled={isProcessing}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow transition active:scale-95 cursor-pointer"
                    >
                      Confirm Dispute & Reopen Case
                    </button>
                    <button
                      onClick={() => setIsDisputing(false)}
                      className="px-3 py-2 rounded-xl bg-slate-200 text-slate-700 font-medium text-xs hover:bg-slate-300 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Audit History Log */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 mb-2">
              <History className="w-4 h-4 text-slate-500" />
              <span>Full Audit History & State Transitions</span>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 space-y-2 text-[11px]">
              {report.auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between border-b border-slate-200/60 pb-1.5 last:border-0 last:pb-0"
                >
                  <div>
                    <span className="font-bold text-slate-800">{log.action}</span>
                    <span className="text-slate-500 ml-2">
                      by {log.actorName} ({log.actorRole})
                    </span>
                    {log.notes && (
                      <p className="text-slate-600 mt-0.5">{log.notes}</p>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-2">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Case GPS: {report.coordinates[0].toFixed(4)}, {report.coordinates[1].toFixed(4)}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
};
