/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Wrench,
  CheckCircle2,
  Clock,
  Camera,
  AlertTriangle,
  MapPin,
  Send,
  Eye,
  FileCheck,
} from 'lucide-react';
import { CivicReport, CivicUser } from '../types';
import { civicDb } from '../services/civicDb';
import { Language, translations } from '../utils/translations';

interface WorkerDashboardProps {
  currentUser: CivicUser;
  language: Language;
  onInspectCase: (caseId: string) => void;
  onRefresh: () => void;
}

const SAMPLE_AFTER_PHOTOS = [
  {
    name: 'Asphalt Macadam Surface Restored',
    url: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80',
    caption: 'Trench backfilled with WMM base and leveled with dense hot-mix asphalt.',
  },
  {
    name: 'Pipeline Sleeved & Pressure Tested',
    url: 'https://images.unsplash.com/photo-1596767858045-8f4b27076712?auto=format&fit=crop&w=800&q=80',
    caption: 'Replaced burst section with reinforced HDPE sleeve and pressure tested.',
  },
  {
    name: 'Sanitized & Cleared Walkway',
    url: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=800&q=80',
    caption: 'All accumulated solid waste cleared, disinfected with bleaching powder.',
  },
];

export const WorkerDashboard: React.FC<WorkerDashboardProps> = ({
  currentUser,
  language,
  onInspectCase,
  onRefresh,
}) => {
  const t = translations[language];
  const allReports = civicDb.getReports();

  // Tasks assigned to this worker or department
  const myTasks = allReports.filter(
    (r) =>
      r.assignedTo?.workerName === currentUser.name ||
      r.assignedTo?.workerId === currentUser.id ||
      r.assignedTo?.department.includes(currentUser.department || '')
  );

  const [selectedTaskForProof, setSelectedTaskForProof] = useState<CivicReport | null>(null);
  const [afterPhotoUrl, setAfterPhotoUrl] = useState(SAMPLE_AFTER_PHOTOS[0].url);
  const [afterCaption, setAfterCaption] = useState(SAMPLE_AFTER_PHOTOS[0].caption);
  const [workerNotes, setWorkerNotes] = useState(
    'Excavated damaged section, reinforced sub-base with aggregate mix, and laid high-grade bitumen surface. Ready for verification.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStartWork = (report: CivicReport) => {
    civicDb.updateWorkerProgress(
      report.id,
      'in_progress',
      currentUser,
      'Field crew arrived on site with equipment and safety signage deployed.'
    );
    onRefresh();
  };

  const handleProofSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskForProof) return;

    setIsSubmitting(true);
    try {
      civicDb.submitResolutionEvidence(
        selectedTaskForProof.id,
        afterPhotoUrl,
        afterCaption,
        workerNotes,
        currentUser
      );
      setSelectedTaskForProof(null);
      onRefresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
            <Wrench className="w-3.5 h-3.5" />
            <span>Field Worker Operations</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Task Queue & Proof Submission Portal
          </h1>
          <p className="text-xs text-slate-400">
            Worker: <strong>{currentUser.name}</strong> • Division: {currentUser.department}
          </p>
        </div>

        <div className="bg-slate-950/70 px-4 py-2 rounded-xl border border-slate-800 text-xs text-right">
          <div className="text-slate-400">Active Assigned Tasks:</div>
          <div className="text-xl font-bold text-teal-300">{myTasks.length} cases</div>
        </div>
      </div>

      {/* Assigned Tasks List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Assigned Work Orders
          </h2>
          <span className="text-xs text-slate-500">
            Submit photographic evidence to advance cases to citizen verification
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myTasks.map((task) => {
            const isAssigned = task.status === 'assigned';
            const isInProgress = task.status === 'in_progress';
            const isAwaiting = task.status === 'awaiting_verification';
            const isResolved = task.status === 'verified_resolved';

            return (
              <div
                key={task.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between text-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {task.caseId}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        isResolved
                          ? 'bg-emerald-100 text-emerald-800'
                          : isAwaiting
                          ? 'bg-purple-100 text-purple-800'
                          : isInProgress
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-800 text-sm line-clamp-1">
                    {task.title}
                  </h3>
                  <p className="text-slate-600 line-clamp-2">{task.description}</p>

                  <div className="flex items-start gap-1.5 text-slate-500 text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{task.address}</span>
                  </div>

                  {task.deadline && (
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 p-1.5 rounded-lg border border-amber-200">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Target SLA Deadline: {new Date(task.deadline).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                {/* Worker Action Buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onInspectCase(task.caseId)}
                    className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Case</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {isAssigned && (
                      <button
                        onClick={() => handleStartWork(task)}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition"
                      >
                        Start Work (In Progress)
                      </button>
                    )}

                    {(isAssigned || isInProgress) && (
                      <button
                        onClick={() => setSelectedTaskForProof(task)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold transition shadow-sm"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Submit After-Photo Proof</span>
                      </button>
                    )}

                    {isAwaiting && (
                      <span className="text-purple-700 font-semibold bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
                        Awaiting Citizen Sign-off
                      </span>
                    )}

                    {isResolved && (
                      <span className="text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verified 5★</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Proof Submission Modal */}
      {selectedTaskForProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl max-w-lg w-full space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-teal-600">
                  Proof of Resolution Submission
                </span>
                <h3 className="font-bold text-slate-900 text-sm">
                  {selectedTaskForProof.caseId}: {selectedTaskForProof.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTaskForProof(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <p className="text-slate-600 text-[11px]">
              Upload timestamped photographic evidence of the finished work and engineering materials applied.
            </p>

            <form onSubmit={handleProofSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Select Completion After-Photo (Preset or Custom):
                </label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {SAMPLE_AFTER_PHOTOS.map((sample, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => {
                        setAfterPhotoUrl(sample.url);
                        setAfterCaption(sample.caption);
                      }}
                      className={`p-1 rounded-xl border text-left transition ${
                        afterPhotoUrl === sample.url
                          ? 'border-teal-500 ring-2 ring-teal-500/30'
                          : 'border-slate-200'
                      }`}
                    >
                      <img
                        src={sample.url}
                        alt="Preview"
                        className="w-full h-14 object-cover rounded-lg"
                      />
                      <div className="text-[9px] font-medium text-slate-700 mt-1 line-clamp-1">
                        {sample.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Photo Caption / Work Summary:
                </label>
                <input
                  type="text"
                  value={afterCaption}
                  onChange={(e) => setAfterCaption(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Detailed Field Work Notes:
                </label>
                <textarea
                  rows={3}
                  value={workerNotes}
                  onChange={(e) => setWorkerNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  placeholder="Materials used, depth repaired, compaction tests..."
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedTaskForProof(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold shadow"
                >
                  {isSubmitting ? 'Submitting Proof...' : 'Submit for Citizen Verification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
