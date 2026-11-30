/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { IssueReportForm } from './components/IssueReportForm';
import { CommunityMap } from './components/CommunityMap';
import { CivicMemoryView } from './components/CivicMemoryView';
import { ImpactAnalytics } from './components/ImpactAnalytics';
import { CaseTracker } from './components/CaseTracker';
import { AdminDashboard } from './components/AdminDashboard';
import { WorkerDashboard } from './components/WorkerDashboard';
import { CitizenDashboard } from './components/CitizenDashboard';
import { ProofOfResolutionModal } from './components/ProofOfResolutionModal';
import { TechnicalVivaModal } from './components/TechnicalVivaModal';
import { CivicReport, CivicUser, UserRole } from './types';
import { civicDb } from './services/civicDb';
import { Language, translations } from './utils/translations';
import { ShieldAlert, History, FileCheck, BrainCircuit, Heart } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('citizen');
  const [currentUser, setCurrentUser] = useState<CivicUser>(civicDb.getCurrentUser());
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [language, setLanguage] = useState<Language>('en');

  // Modals & Target Cases
  const [inspectingReport, setInspectingReport] = useState<CivicReport | null>(null);
  const [vivaModalOpen, setVivaModalOpen] = useState(false);
  const [selectedCaseIdForTrack, setSelectedCaseIdForTrack] = useState<string>('CS-2026-BLR-0101');

  // Refresh trigger when DB updates
  const [refreshKey, setRefreshKey] = useState(0);
  const triggerRefresh = () => setRefreshKey((k) => k + 1);

  const handleSelectRole = (role: UserRole) => {
    civicDb.switchUserByRole(role);
    setCurrentRole(role);
    setCurrentUser(civicDb.getCurrentUser());
  };

  const handleOpenCase = (caseId: string) => {
    const report = civicDb.getReportById(caseId);
    if (report) {
      setInspectingReport(report);
    } else {
      setSelectedCaseIdForTrack(caseId);
      setActiveTab('track');
    }
  };

  const handleTrackCase = (caseId: string) => {
    setSelectedCaseIdForTrack(caseId);
    setActiveTab('track');
  };

  const t = translations[language];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-teal-500 selection:text-white">
      {/* Navigation */}
      <Navbar
        currentRole={currentRole}
        currentUser={currentUser}
        onSelectRole={handleSelectRole}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        language={language}
        onToggleLanguage={setLanguage}
        onOpenVivaModal={() => setVivaModalOpen(true)}
      />

      {/* Main Tab Content */}
      <main className="flex-1">
        {activeTab === 'overview' && (
          <HeroSection
            language={language}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'report' && (
          <IssueReportForm
            currentUser={currentUser}
            language={language}
            onReportCreated={(rep) => {
              triggerRefresh();
            }}
            onNavigateToCase={(caseId) => {
              setSelectedCaseIdForTrack(caseId);
              setActiveTab('track');
            }}
          />
        )}

        {activeTab === 'map' && (
          <CommunityMap
            language={language}
            onSelectCase={handleOpenCase}
          />
        )}

        {activeTab === 'civic-memory' && (
          <CivicMemoryView
            language={language}
            onNavigateToCase={handleOpenCase}
          />
        )}

        {activeTab === 'impact' && (
          <ImpactAnalytics
            language={language}
            onNavigateToCase={handleOpenCase}
          />
        )}

        {activeTab === 'track' && (
          <CaseTracker
            initialCaseId={selectedCaseIdForTrack}
            currentUser={currentUser}
            language={language}
            onOpenProofModal={(rep) => setInspectingReport(rep)}
            onNavigateToCivicMemory={() => setActiveTab('civic-memory')}
          />
        )}

        {activeTab === 'citizen-dash' && (
          <CitizenDashboard
            currentUser={currentUser}
            language={language}
            onInspectCase={handleOpenCase}
            onNavigateToReport={() => setActiveTab('report')}
          />
        )}

        {activeTab === 'admin-dash' && (
          <AdminDashboard
            currentUser={currentUser}
            language={language}
            onInspectCase={handleOpenCase}
            onRefresh={triggerRefresh}
          />
        )}

        {activeTab === 'worker-dash' && (
          <WorkerDashboard
            currentUser={currentUser}
            language={language}
            onInspectCase={handleOpenCase}
            onRefresh={triggerRefresh}
          />
        )}
      </main>

      {/* Proof of Resolution Side-by-Side Modal */}
      {inspectingReport && (
        <ProofOfResolutionModal
          report={inspectingReport}
          currentUser={currentUser}
          language={language}
          onClose={() => setInspectingReport(null)}
          onReportUpdated={(updated) => {
            setInspectingReport(updated);
            triggerRefresh();
          }}
        />
      )}

      {/* Technical Viva & Academic Presentation Modal */}
      {vivaModalOpen && (
        <TechnicalVivaModal onClose={() => setVivaModalOpen(false)} />
      )}

      {/* Professional Civic Tech Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-extrabold text-base">
              <ShieldAlert className="w-5 h-5 text-teal-400" />
              <span>AI CivicSense</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              An Explainable AI-Powered Community Issue Intelligence, Verified Resolution, and Civic Memory Prevention Platform.
            </p>
            <div className="text-[10px] text-teal-400/90 font-mono">
              Third-Semester CS Engineering Societal Project
            </div>
          </div>

          <div>
            <div className="font-bold text-white uppercase text-[11px] tracking-wider mb-2">
              Core Capabilities
            </div>
            <ul className="space-y-1.5 text-[11px]">
              <li>Civic Memory Hotspot Tracking</li>
              <li>Explainable Priority Engine (0-100)</li>
              <li>Side-by-Side Resolution Evidence</li>
              <li>Citizen Verification & Dispute Audit</li>
              <li>Municipal Engineering Recommendations</li>
            </ul>
          </div>

          <div>
            <div className="font-bold text-white uppercase text-[11px] tracking-wider mb-2">
              Demonstration Personas
            </div>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <button
                  onClick={() => {
                    handleSelectRole('citizen');
                    setActiveTab('citizen-dash');
                  }}
                  className="hover:text-teal-300 transition"
                >
                  Citizen (Priya Sharma - Ward 112)
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    handleSelectRole('admin');
                    setActiveTab('admin-dash');
                  }}
                  className="hover:text-amber-300 transition"
                >
                  Administrator (Commissioner K. Rao)
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    handleSelectRole('worker');
                    setActiveTab('worker-dash');
                  }}
                  className="hover:text-blue-300 transition"
                >
                  Field Worker (Ramesh Kumar - Roads)
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-white uppercase text-[11px] tracking-wider mb-1">
              Project Evaluation
            </div>
            <p className="text-[11px] text-slate-400">
              Prepared for societal viva evaluation. Designed with real Leaflet geocoding, bilingual Kannada/English accessibility, and testable decoupled algorithms.
            </p>
            <button
              onClick={() => setVivaModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 text-teal-300 border border-teal-500/40 hover:bg-teal-500/30 transition text-xs font-semibold"
            >
              <span>View Technical Viva Guide</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-800 text-[11px] flex flex-wrap items-center justify-between text-slate-500">
          <div>
            © 2026 AI CivicSense • Computer Science & Engineering Societal Project.
          </div>
          <div className="flex items-center gap-1">
            Built with transparency, accountability, and citizen trust.
          </div>
        </div>
      </footer>
    </div>
  );
}
