/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  GraduationCap,
  X,
  CheckCircle2,
  BrainCircuit,
  History,
  ShieldAlert,
  Database,
  Code2,
  Sparkles,
  Layers,
  FileText,
} from 'lucide-react';

interface TechnicalVivaModalProps {
  onClose: () => void;
}

export const TechnicalVivaModal: React.FC<TechnicalVivaModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'algorithms' | 'schema' | 'script'>('overview');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">
                Third-Semester CS Engineering Societal Project
              </span>
              <h2 className="text-base font-bold text-white">
                Technical Viva & Architectural Evaluation Guide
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

        {/* Tab Navigation */}
        <div className="flex items-center px-6 bg-slate-100 border-b border-slate-200 text-xs font-semibold">
          {[
            { id: 'overview', label: '1. Project Abstract & 4 Questions' },
            { id: 'algorithms', label: '2. Explainable AI & Recurrence Formulas' },
            { id: 'schema', label: '3. Relational Schema & RBAC' },
            { id: 'script', label: '4. 2-Minute Viva Live Demo Script' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-3 border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-teal-600 text-teal-900 font-bold bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700 flex-1">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 text-teal-950 space-y-2">
                <h3 className="font-bold text-sm text-teal-950">
                  Project Title: AI CivicSense (Societal Engineering Innovation)
                </h3>
                <p className="leading-relaxed text-xs">
                  A transparent civic intelligence and verification platform that tackles the chronic municipal issue of repeated superficial repairs. The core differentiation is <strong>Civic Memory</strong>: remembering spatial defect history, calculating explainable priority, and requiring photographic proof of resolution with citizen sign-off.
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  The 4 Answers Provided to the Evaluation Panel:
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <strong className="text-slate-900">1. What is the problem?</strong>
                    <p className="text-slate-600 text-[11px]">
                      Rule-based baseline NLP classifier categorizes civic issues (potholes, drainage, water bursts, dumping) with confidence scores and keyword extraction.
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <strong className="text-slate-900">2. Where is it & how urgent?</strong>
                    <p className="text-slate-600 text-[11px]">
                      Leaflet OpenStreetMap geocoding + Explainable Priority Engine (0-100) combining safety danger words, community votes, aging hours, and facility proximity.
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <strong className="text-slate-900">3. Was it actually resolved?</strong>
                    <p className="text-slate-600 text-[11px]">
                      Proof of Resolution workflow: Field workers must submit "After" photos and repair notes. Citizens verify or dispute the fix with a star rating.
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <strong className="text-slate-900">4. Has it returned? (Civic Memory)</strong>
                    <p className="text-slate-600 text-[11px]">
                      Spatial clustering within 150m links historical repairs to new occurrences, generating a Recurrence Score and evidence-based prevention directives.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'algorithms' && (
            <div className="space-y-4">
              <div className="bg-slate-900 text-white rounded-2xl p-4 font-mono text-[11px] space-y-2 border border-slate-800">
                <div className="text-teal-400 font-bold">
                  // 1. Explainable Priority Score Formulation (0 - 100)
                </div>
                <div className="text-slate-300">
                  Priority = SafetyImpact(0..25) + Severity(0..20) + CommunitySupport(0..15) + TimeUnresolved(0..15) + RecurrenceHistory(0..15) + VitalFacility(0..10)
                </div>
                <div className="text-slate-400 text-[10px]">
                  Bands: Critical (80-100), High (60-79), Medium (35-59), Low (0-34).
                </div>
              </div>

              <div className="bg-slate-900 text-white rounded-2xl p-4 font-mono text-[11px] space-y-2 border border-slate-800">
                <div className="text-amber-400 font-bold">
                  // 2. Spatial Recurrence Detection & Distance
                </div>
                <div className="text-slate-300">
                  Distance = Haversine(lat1, lon1, lat2, lon2) &lt; 150 meters
                </div>
                <div className="text-slate-300">
                  Recurrence Score = min(100, (totalIncidents × 16) + (reopenedCases × 24) + (postResolutionRepeats × 20))
                </div>
              </div>

              <div className="bg-slate-900 text-white rounded-2xl p-4 font-mono text-[11px] space-y-2 border border-slate-800">
                <div className="text-emerald-400 font-bold">
                  // 3. Repeat-Issue Rate Metric Formulation
                </div>
                <div className="text-slate-300">
                  RepeatIssueRate = (Unique Spatial Clusters with &gt;= 2 Incidents / Total Unique Spatial Clusters) × 100
                </div>
              </div>
            </div>
          )}

          {activeTab === 'schema' && (
            <div className="space-y-4">
              <p className="text-slate-600">
                The database design implements full relational integrity with explicit foreign keys, state transition audit trails, and role-based access control.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-bold text-slate-900">Table: users</div>
                  <div className="text-slate-600 mt-1">
                    id, name, email, role (citizen, admin, worker), department, phone, ward
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-bold text-slate-900">Table: reports</div>
                  <div className="text-slate-600 mt-1">
                    id, case_id, title, description, category, status, priority_score, coordinates, address, deadline
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-bold text-slate-900">Table: report_media</div>
                  <div className="text-slate-600 mt-1">
                    before_photo_url, after_photo_url, worker_notes, timestamp
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-bold text-slate-900">Table: audit_logs</div>
                  <div className="text-slate-600 mt-1">
                    id, report_id, timestamp, actor_role, actor_name, action, previous_state, new_state, notes
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'script' && (
            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
              <h4 className="font-bold text-slate-900 text-sm">
                2-Minute Live Demonstration Walkthrough for the Viva Panel:
              </h4>

              <ol className="list-decimal list-inside space-y-2 text-slate-700 leading-relaxed">
                <li>
                  <strong>Step 1 (Overview):</strong> Open <em>AI CivicSense</em>. Highlight the live database metrics (Total stored cases, verified resolution rate, and repeat-issue rate).
                </li>
                <li>
                  <strong>Step 2 (Report with Civic Memory):</strong> Switch to <em>Citizen (Priya Sharma)</em>. Go to <em>Report Issue</em>. Type "Deep pothole on 100ft road". Show how the AI suggests "pothole" with 90%+ confidence and instantly triggers a <em>Civic Memory Alert</em> showing earlier cases at that coordinate!
                </li>
                <li>
                  <strong>Step 3 (Admin Triage):</strong> Switch to <em>Administrator (Commissioner K. Rao)</em>. Open <em>Admin Dashboard</em>. Assign the case to <em>Ramesh Kumar (Road Infrastructure)</em> with a 48h deadline.
                </li>
                <li>
                  <strong>Step 4 (Field Worker Proof):</strong> Switch to <em>Field Worker (Ramesh Kumar)</em>. Open <em>Worker Dashboard</em>. Click <em>Submit After-Photo Proof</em>, upload repair photo and asphalt notes.
                </li>
                <li>
                  <strong>Step 5 (Proof Verification):</strong> Switch back to <em>Citizen</em>. View <em>Track Case</em>. Open <em>Proof of Resolution</em> to inspect the side-by-side Before/After photos and click <em>Confirm Resolution (5★)</em>.
                </li>
                <li>
                  <strong>Step 6 (Civic Memory & Prevention):</strong> Navigate to <em>Civic Memory</em>. Point out the 84/100 recurrence hotspot and the system-generated engineering directive (milled excavation + geo-textile membrane).
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Societal Project Viva Guide • AI CivicSense
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
