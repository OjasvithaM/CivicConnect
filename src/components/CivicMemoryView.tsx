/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  History,
  MapPin,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  RefreshCw,
  TrendingUp,
  FileText,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  Info,
} from 'lucide-react';
import { CivicReport, PreventionRecommendation } from '../types';
import { civicDb } from '../services/civicDb';
import {
  calculateLocationRecurrenceScore,
  generatePreventionRecommendations,
} from '../utils/civic-algorithms';
import { Language, translations } from '../utils/translations';

interface CivicMemoryViewProps {
  language: Language;
  onNavigateToCase: (caseId: string) => void;
}

export const CivicMemoryView: React.FC<CivicMemoryViewProps> = ({
  language,
  onNavigateToCase,
}) => {
  const t = translations[language];
  const allReports = civicDb.getReports();

  // Group reports by Spatial Hotspot clusters (~150m grid)
  const hotspotsMap = new Map<string, { address: string; coordinates: [number, number]; reports: CivicReport[] }>();

  allReports.forEach((report) => {
    // Round to 3 decimal places (~110m resolution)
    const key = `${report.coordinates[0].toFixed(3)},${report.coordinates[1].toFixed(3)}`;
    const existing = hotspotsMap.get(key) || {
      address: report.address,
      coordinates: report.coordinates,
      reports: [],
    };
    existing.reports.push(report);
    hotspotsMap.set(key, existing);
  });

  const hotspotList = Array.from(hotspotsMap.entries())
    .map(([key, data]) => {
      // Count reopens and repeat cases after closure
      const totalIncidents = data.reports.length;
      const reopens = data.reports.reduce((acc, r) => acc + (r.reopenedCount || 0), 0);
      const resolvedRepeats = data.reports.filter((r) => r.status === 'verified_resolved').length;

      const recurrenceCalc = calculateLocationRecurrenceScore(totalIncidents, reopens, resolvedRepeats);
      const recommendations = generatePreventionRecommendations(
        data.reports[0].category,
        totalIncidents,
        reopens,
        data.reports.map((r) => r.caseId)
      );

      return {
        key,
        address: data.address,
        coordinates: data.coordinates,
        reports: data.reports.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
        totalIncidents,
        reopens,
        recurrenceScore: recurrenceCalc.score,
        recurrenceLevel: recurrenceCalc.level,
        formulaBreakdown: recurrenceCalc.formulaBreakdown,
        recommendations,
      };
    })
    .sort((a, b) => b.recurrenceScore - a.recurrenceScore);

  const [selectedHotspotKey, setSelectedHotspotKey] = useState<string>(
    hotspotList[0]?.key || ''
  );

  const activeHotspot =
    hotspotList.find((h) => h.key === selectedHotspotKey) || hotspotList[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <History className="w-4 h-4" />
            <span>Signature Capability</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {t.civicMemoryTitle}
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            {t.civicMemorySubtitle} Instead of treating every civic complaint in isolation, Civic Memory aggregates incidents across time, analyzes repetitive repair failures, and suggests engineering-grade prevention.
          </p>
        </div>
      </div>

      {/* Main Grid: Left Hotspots List, Right Location Timeline & Prevention */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Hotspots Master List (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="font-bold text-slate-800 text-xs uppercase tracking-wider">
              Tracked Spatial Hotspots
            </div>
            <span className="text-[11px] text-slate-500">
              {hotspotList.length} unique coordinates
            </span>
          </div>

          <div className="space-y-2">
            {hotspotList.map((spot) => {
              const isSelected = spot.key === activeHotspot?.key;
              return (
                <button
                  key={spot.key}
                  onClick={() => setSelectedHotspotKey(spot.key)}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-teal-500/30'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-xs line-clamp-1">
                      {spot.address.split(',')[0]}
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        spot.recurrenceScore >= 70
                          ? 'bg-rose-500 text-white'
                          : spot.recurrenceScore >= 40
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {spot.recurrenceScore}/100
                    </span>
                  </div>

                  <p
                    className={`text-[11px] mt-1 line-clamp-1 ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {spot.address}
                  </p>

                  <div
                    className={`flex items-center gap-3 mt-2 text-[10px] ${
                      isSelected ? 'text-teal-300' : 'text-slate-600'
                    }`}
                  >
                    <span>{spot.totalIncidents} incidents logged</span>
                    <span>•</span>
                    <span>{spot.reopens} reopens</span>
                    <span>•</span>
                    <span className="capitalize">{spot.recurrenceLevel} Hotspot</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Hotspot Deep Dive (8 Cols) */}
        {activeHotspot && (
          <div className="lg:col-span-8 space-y-6">
            {/* Hotspot Recurrence Score Header */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    <span>Coordinates: {activeHotspot.coordinates[0].toFixed(4)}, {activeHotspot.coordinates[1].toFixed(4)}</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                    {activeHotspot.address}
                  </h2>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-right sm:min-w-[180px]">
                  <div className="text-[10px] text-slate-500 font-medium uppercase">
                    Location Recurrence Score
                  </div>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    <span className="text-2xl font-black text-rose-600">
                      {activeHotspot.recurrenceScore}
                    </span>
                    <span className="text-xs text-slate-400">/ 100</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 ml-1">
                      {activeHotspot.recurrenceLevel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Documented Formula Breakdown Card */}
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Transparent Recurrence Formula: </span>
                  <code className="font-mono text-[11px] bg-amber-100 px-1 py-0.5 rounded">
                    {activeHotspot.formulaBreakdown}
                  </code>
                  <p className="text-[11px] text-amber-800 mt-1">
                    Incorporates repeated complaint volume, citizen reopenings post-closure, and recurrence frequency within 150m.
                  </p>
                </div>
              </div>
            </div>

            {/* Evidence-Based Prevention Recommendations */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                  <h3 className="font-bold text-sm text-slate-900">
                    System-Generated Municipal Prevention Recommendations
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                  Engineering Root-Cause Analysis
                </span>
              </div>

              <div className="space-y-3">
                {activeHotspot.recommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-slate-900 text-sm">{rec.title}</div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          rec.urgency === 'urgent_engineering'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-blue-100 text-blue-800 border border-blue-200'
                        }`}
                      >
                        {rec.urgency.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-slate-600 leading-relaxed">
                      <strong>Underlying Cause: </strong>
                      {rec.reason}
                    </p>

                    <div className="p-2.5 bg-teal-50 border border-teal-200 rounded-lg text-teal-950 font-medium">
                      <strong>Recommended Engineering Action: </strong>
                      {rec.recommendedAction}
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <span>Evidence Cases: {rec.evidenceCaseIds.join(', ')}</span>
                      <span className="italic text-teal-700">{rec.technicalVivaNote}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chronological Incident Timeline at this Location */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-teal-600" />
                  <h3 className="font-bold text-sm text-slate-900">
                    Recorded Incident & Resolution Timeline
                  </h3>
                </div>
                <span className="text-xs text-slate-500">
                  {activeHotspot.reports.length} connected records
                </span>
              </div>

              <div className="relative border-l-2 border-slate-200 ml-3 space-y-6 pt-2">
                {activeHotspot.reports.map((report, idx) => {
                  const isCurrent = idx === 0;
                  return (
                    <div key={report.id} className="relative pl-6 space-y-2">
                      {/* Timeline dot */}
                      <span
                        className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 border-white ${
                          isCurrent
                            ? 'bg-teal-500 ring-4 ring-teal-100'
                            : report.status === 'verified_resolved'
                            ? 'bg-emerald-500'
                            : 'bg-amber-400'
                        }`}
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-slate-900">
                            {report.caseId}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                            {report.category.replace('_', ' ')}
                          </span>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-teal-800">
                              Active / Most Recent
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <h4 className="font-semibold text-xs text-slate-800">
                        {report.title}
                      </h4>
                      <p className="text-[11px] text-slate-600">{report.description}</p>

                      {/* Status & Proof Details */}
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px] flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-slate-500">Status: </span>
                          <span className="font-semibold text-slate-800 capitalize">
                            {report.status.replace('_', ' ')}
                          </span>
                          {report.verification?.rating && (
                            <span className="ml-2 text-amber-600 font-bold">
                              {'★'.repeat(report.verification.rating)}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => onNavigateToCase(report.caseId)}
                          className="flex items-center gap-1 text-teal-700 hover:text-teal-900 font-bold transition"
                        >
                          <span>Inspect Evidence</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
