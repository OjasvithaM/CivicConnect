/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  Filter,
  Layers,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  Clock,
  History,
  X,
  ArrowRight,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import { CivicReport, IssueCategory, IssueStatus } from '../types';
import { civicDb } from '../services/civicDb';
import { Language, translations } from '../utils/translations';

interface CommunityMapProps {
  language: Language;
  onSelectCase: (caseId: string) => void;
  onOpenReportAtCoordinate?: (lat: number, lng: number) => void;
}

export const CommunityMap: React.FC<CommunityMapProps> = ({
  language,
  onSelectCase,
  onOpenReportAtCoordinate,
}) => {
  const t = translations[language];
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [reports, setReports] = useState<CivicReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<CivicReport | null>(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'markers' | 'density'>('markers');

  // Load reports
  useEffect(() => {
    setReports(civicDb.getReports());
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Center on Bangalore (where seed data coordinates reside)
    const map = L.map(mapContainerRef.current, {
      center: [12.965, 77.61],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | AI CivicSense',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = layerGroup;
    mapInstanceRef.current = map;

    // Optional click handler on map
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (onOpenReportAtCoordinate) {
        // user clicked map
      }
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Markers on filter or reports change
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    const filtered = reports.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (statusFilter !== 'all') {
        if (statusFilter === 'active' && ['verified_resolved', 'rejected', 'duplicate'].includes(r.status))
          return false;
        if (statusFilter === 'awaiting' && r.status !== 'awaiting_verification') return false;
        if (statusFilter === 'resolved' && r.status !== 'verified_resolved') return false;
      }
      if (priorityFilter !== 'all' && r.priority.priorityBand !== priorityFilter) return false;
      return true;
    });

    filtered.forEach((report) => {
      const isRecurring = report.reopenedCount > 0 || (report.priority.factors.recurrenceHistory >= 10);
      const isResolved = report.status === 'verified_resolved';
      const isAwaiting = report.status === 'awaiting_verification';
      const isHighPriority = report.priority.priorityBand === 'critical' || report.priority.priorityBand === 'high';

      // Status marker colors:
      // Verified: emerald
      // Awaiting verification: purple
      // Critical / High open: rose / orange
      // Standard active: blue
      let pinColor = '#3b82f6';
      if (isResolved) pinColor = '#10b981';
      else if (isAwaiting) pinColor = '#8b5cf6';
      else if (isHighPriority) pinColor = '#ef4444';
      else pinColor = '#f59e0b';

      if (viewMode === 'density') {
        // Render density circle with radius based on priority and recurrence
        const circle = L.circle(report.coordinates, {
          color: pinColor,
          fillColor: pinColor,
          fillOpacity: 0.35,
          radius: isRecurring ? 180 : 100,
        });

        circle.on('click', () => {
          setSelectedReport(report);
        });

        circle.addTo(markersLayerRef.current!);
      } else {
        // Custom SVG Pin Marker
        const customIcon = L.divIcon({
          className: 'custom-civic-marker',
          html: `
            <div style="
              background-color: ${pinColor};
              width: 32px;
              height: 32px;
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              border: 2px solid white;
              box-shadow: 0 4px 10px rgba(0,0,0,0.3);
              display: flex;
              align-items: center;
              justify-content: center;
              position: relative;
            ">
              <div style="
                transform: rotate(45deg);
                color: white;
                font-weight: bold;
                font-size: 11px;
              ">
                ${report.priority.totalScore}
              </div>
              ${
                isRecurring
                  ? `<div style="
                      position: absolute;
                      top: -4px;
                      right: -4px;
                      width: 10px;
                      height: 10px;
                      background: #f59e0b;
                      border-radius: 50%;
                      border: 1.5px solid white;
                    " title="Recurring Hotspot"></div>`
                  : ''
              }
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32],
        });

        const marker = L.marker(report.coordinates, { icon: customIcon });

        marker.on('click', () => {
          setSelectedReport(report);
        });

        marker.addTo(markersLayerRef.current!);
      }
    });
  }, [reports, categoryFilter, statusFilter, priorityFilter, viewMode]);

  return (
    <div className="relative w-full h-[calc(100vh-8rem)] min-h-[550px] flex flex-col overflow-hidden bg-slate-100">
      {/* Top Filter Bar */}
      <div className="z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 font-bold text-slate-800 mr-1">
            <Filter className="w-3.5 h-3.5 text-teal-600" />
            <span>Map Filters:</span>
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">All Categories</option>
            <option value="pothole">Potholes & Roads</option>
            <option value="garbage">Garbage & Dumping</option>
            <option value="drainage">Drainage & Floods</option>
            <option value="streetlight">Broken Streetlights</option>
            <option value="water_leakage">Water Leakage</option>
            <option value="public_infra">Public Infrastructure</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Issues (Open/Assigned/Progress)</option>
            <option value="awaiting">Awaiting Verification</option>
            <option value="resolved">Verified Resolved</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical (80-100)</option>
            <option value="high">High (60-79)</option>
            <option value="medium">Medium (35-59)</option>
            <option value="low">Low (0-34)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode('markers')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition ${
                viewMode === 'markers'
                  ? 'bg-white shadow text-slate-900'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapPin className="w-3 h-3" />
              <span>Pins</span>
            </button>
            <button
              onClick={() => setViewMode('density')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition ${
                viewMode === 'density'
                  ? 'bg-white shadow text-slate-900'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>Density Heatmap</span>
            </button>
          </div>

          <span className="text-[11px] text-slate-500 hidden sm:inline">
            Showing {reports.length} issues
          </span>
        </div>
      </div>

      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Map Legend */}
      <div className="absolute bottom-6 left-6 z-10 bg-white/95 backdrop-blur border border-slate-200 rounded-xl p-3 shadow-lg text-[11px] space-y-1.5 max-w-xs hidden sm:block">
        <div className="font-bold text-slate-900 mb-1">Incident Status Legend</div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-500 border border-white" />
          <span className="text-slate-700">Critical / High Open Priority</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-purple-500 border border-white" />
          <span className="text-slate-700">Awaiting Citizen Verification</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-emerald-500 border border-white" />
          <span className="text-slate-700">Verified Resolved</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-400 border border-white" />
          <span className="text-slate-700">Civic Memory Recurring Hotspot</span>
        </div>
      </div>

      {/* Selected Report Detail Slide-Over Drawer */}
      {selectedReport && (
        <div className="absolute right-4 top-16 bottom-4 w-96 max-w-[calc(100vw-2rem)] z-20 bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-right-4">
          {/* Header */}
          <div className="p-4 bg-slate-900 text-white flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-teal-300">
                  {selectedReport.caseId}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-slate-300 border border-slate-700">
                  {selectedReport.category.replace('_', ' ')}
                </span>
              </div>
              <h3 className="font-bold text-sm text-white mt-1 line-clamp-2">
                {selectedReport.title}
              </h3>
            </div>
            <button
              onClick={() => setSelectedReport(null)}
              className="text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="p-4 overflow-y-auto flex-1 space-y-4 text-xs">
            {/* Status & Priority Badge */}
            <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div>
                <div className="text-[10px] text-slate-400">Current Status:</div>
                <div className="font-bold text-slate-800 capitalize">
                  {selectedReport.status.replace('_', ' ')}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400">Priority Score:</div>
                <div className="font-black text-rose-600 text-sm">
                  {selectedReport.priority.totalScore}/100 [{selectedReport.priority.priorityBand.toUpperCase()}]
                </div>
              </div>
            </div>

            {/* Photo Preview */}
            {selectedReport.media?.beforePhotoUrl && (
              <div className="rounded-xl overflow-hidden border border-slate-200">
                <img
                  src={selectedReport.media.beforePhotoUrl}
                  alt="Issue"
                  className="w-full h-36 object-cover"
                />
                <div className="p-2 bg-slate-50 text-[11px] text-slate-600">
                  {selectedReport.media.beforePhotoCaption || 'Initial report photo'}
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <div className="font-bold text-slate-800 mb-0.5">Report Description:</div>
              <p className="text-slate-600 leading-relaxed">{selectedReport.description}</p>
            </div>

            {/* Location & Ward */}
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1 text-[11px]">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                <span className="text-slate-700">{selectedReport.address}</span>
              </div>
              {selectedReport.landmark && (
                <div className="text-slate-500 pl-5">Landmark: {selectedReport.landmark}</div>
              )}
              {selectedReport.ward && (
                <div className="text-teal-700 font-medium pl-5">{selectedReport.ward}</div>
              )}
            </div>

            {/* Civic Memory Recurrence Badge */}
            {selectedReport.priority.factors.recurrenceHistory >= 10 && (
              <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-300 text-amber-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-950">
                  <History className="w-3.5 h-3.5 text-amber-700" />
                  <span>Civic Memory Alert</span>
                </div>
                <p className="text-[11px]">
                  Chronic hotspot with recurring incidents recorded at this exact coordinate.
                </p>
              </div>
            )}

            {/* Assigned Worker / Verification Status */}
            {selectedReport.assignedTo && (
              <div className="border-t border-slate-100 pt-2 text-[11px]">
                <div className="text-slate-500">Assigned To:</div>
                <div className="font-semibold text-slate-800">
                  {selectedReport.assignedTo.workerName} ({selectedReport.assignedTo.department})
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer CTA */}
          <div className="p-3 bg-slate-50 border-t border-slate-200">
            <button
              onClick={() => onSelectCase(selectedReport.caseId)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition shadow"
            >
              <Eye className="w-4 h-4" />
              <span>Inspect Proof & Audit Trail</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
