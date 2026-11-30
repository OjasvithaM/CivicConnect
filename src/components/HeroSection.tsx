/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ShieldAlert,
  MapPin,
  CheckCircle2,
  History,
  TrendingUp,
  ArrowRight,
  BrainCircuit,
  Eye,
  RefreshCw,
  FileCheck,
} from 'lucide-react';
import { Language, translations } from '../utils/translations';
import { calculateAdminMetrics } from '../utils/civic-algorithms';
import { civicDb } from '../services/civicDb';

interface HeroSectionProps {
  language: Language;
  onNavigate: (tab: string) => void;
  onOpenReportWithCategory?: (category: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ language, onNavigate }) => {
  const t = translations[language];
  const reports = civicDb.getReports();
  const metrics = calculateAdminMetrics(reports);

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#14b8a6_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/30">
            <BrainCircuit className="w-4 h-4 text-teal-400" />
            <span>Explainable Civic Intelligence • Civic Memory • Resolution Audit</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            “Every Civic Issue Has a Story. <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-teal-400 to-emerald-400">
              Every Resolution Needs Proof.”
            </span>
          </h1>

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
            {t.heroSubtitle}
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('report')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-teal-500/25 transition active:scale-95 cursor-pointer"
            >
              <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
              <span>{t.reportIssueBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('map')}
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 hover:border-slate-600 transition cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-teal-400" />
              <span>{t.exploreMapBtn}</span>
            </button>

            <button
              onClick={() => onNavigate('civic-memory')}
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700/80 transition cursor-pointer"
            >
              <History className="w-4 h-4 text-amber-400" />
              <span>{t.howItWorksBtn}</span>
            </button>
          </div>

          {/* Live System Metrics Bar - Connected directly to Database */}
          <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto text-left">
            <div className="bg-slate-800/70 backdrop-blur border border-slate-700/80 rounded-xl p-3.5">
              <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
                <span>Total Stored Cases</span>
                <span className="w-2 h-2 rounded-full bg-teal-400" />
              </div>
              <div className="text-2xl font-bold text-white mt-1">{metrics.totalReports}</div>
              <div className="text-[11px] text-teal-400 font-medium mt-0.5">Live Database Records</div>
            </div>

            <div className="bg-slate-800/70 backdrop-blur border border-slate-700/80 rounded-xl p-3.5">
              <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
                <span>Verified Resolved</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{metrics.verifiedResolvedCount}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Citizen Signed Proof</div>
            </div>

            <div className="bg-slate-800/70 backdrop-blur border border-slate-700/80 rounded-xl p-3.5">
              <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
                <span>Repeat-Issue Rate</span>
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-2xl font-bold text-amber-300 mt-1">{metrics.repeatIssueRate}%</div>
              <div className="text-[11px] text-amber-400/90 truncate mt-0.5" title={metrics.repeatIssueFormula}>
                {metrics.repeatIssueFormula}
              </div>
            </div>

            <div className="bg-slate-800/70 backdrop-blur border border-slate-700/80 rounded-xl p-3.5">
              <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
                <span>Avg Resolution Time</span>
                <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <div className="text-2xl font-bold text-cyan-300 mt-1">{metrics.avgResolutionHours}h</div>
              <div className="text-[11px] text-slate-400 mt-0.5">First-Response: ~{metrics.avgResponseHours}h</div>
            </div>
          </div>
        </div>
      </section>

      {/* The 4 Core Architectural Questions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
            Societal Project Framework
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            The 4 Foundational Questions AI CivicSense Answers
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Standard complaint portals simply accept tickets and close them arbitrarily. AI CivicSense creates full transparency, spatial recurrence intelligence, and accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Question 1 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-base mb-4">
              1
            </div>
            <h3 className="text-base font-bold text-slate-900">What is the problem?</h3>
            <p className="text-slate-600 text-xs mt-2 leading-relaxed">
              Automated baseline NLP classification identifies categories (potholes, water leaks, garbage, etc.) and highlights safety keywords with transparent confidence scoring.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-teal-700 font-semibold">
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Transparent AI Keyword Engine</span>
            </div>
          </div>

          {/* Question 2 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-base mb-4">
              2
            </div>
            <h3 className="text-base font-bold text-slate-900">Where is it & how urgent?</h3>
            <p className="text-slate-600 text-xs mt-2 leading-relaxed">
              Leaflet OpenStreetMap coordinates, public safety hazards, community upvotes, and vital facility proximity generate an explainable 0-100 priority score.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-blue-700 font-semibold">
              <Eye className="w-3.5 h-3.5" />
              <span>Explainable Factor Scoring (0-100)</span>
            </div>
          </div>

          {/* Question 3 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-base mb-4">
              3
            </div>
            <h3 className="text-base font-bold text-slate-900">Was it actually resolved?</h3>
            <p className="text-slate-600 text-xs mt-2 leading-relaxed">
              Requires field workers to upload timestamped "After" photos and completion notes. Citizens verify or dispute the fix side-by-side with original photos.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-purple-700 font-semibold">
              <FileCheck className="w-3.5 h-3.5" />
              <span>Side-by-Side Photographic Proof</span>
            </div>
          </div>

          {/* Question 4 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-base mb-4">
              4
            </div>
            <h3 className="text-base font-bold text-slate-900">Has it returned? (Civic Memory)</h3>
            <p className="text-slate-600 text-xs mt-2 leading-relaxed">
              The signature feature. Compares proximity and history to detect recurring failures, computes a quantitative recurrence score, and outputs root-cause prevention steps.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-amber-700 font-semibold">
              <History className="w-3.5 h-3.5" />
              <span>Spatial Recurrence & Prevention</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Civic Memory Case Walkthrough Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 sm:p-10 text-white border border-slate-700 shadow-xl">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <History className="w-4 h-4" />
                <span>Featured Showcase: Case CS-2026-BLR-0101</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                How Civic Memory Exposed a 3-Time Recurring Asphalt Failure
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                On Indiranagar 100ft Road, cold-mix asphalt patches dissolved three times after monsoon rains.
                Standard municipal ticketing logged each as a separate "closed" ticket. AI CivicSense linked all three incidents, computed an 88/100 critical priority, and issued a structural prevention recommendation for a 150mm milled excavation with geo-textile membrane.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => onNavigate('civic-memory')}
                  className="px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition"
                >
                  Inspect Civic Memory Timeline
                </button>
                <button
                  onClick={() => onNavigate('track')}
                  className="px-4 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-medium text-xs transition"
                >
                  Track Case Evidence Proof
                </button>
              </div>
            </div>

            <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 w-full lg:w-96 text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Location:</span>
                <span className="font-semibold text-white">Indiranagar 100ft Road</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Civic Incidents Logged:</span>
                <span className="font-bold text-amber-400">3 Incidents (2 Reopens)</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Recurrence Score:</span>
                <span className="font-bold text-rose-400">84/100 [Severe Hotspot]</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Explainable Priority:</span>
                <span className="font-bold text-rose-400">88/100 [CRITICAL]</span>
              </div>
              <div className="pt-1 text-[11px] text-teal-300">
                Action: Structural DBM Asphalt Reconstruction + Roadside Drainage Releveling.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
