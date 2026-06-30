import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, SlidersHorizontal, Eye, ThumbsUp, Calendar, 
  Map as MapIcon, RefreshCw, CheckCircle, Clock, AlertTriangle, ChevronRight, X, Sparkles, Filter
} from 'lucide-react';
import { CivicIssue, IssueType, IssueStatus } from '../types';

interface MapScreenProps {
  issues: CivicIssue[];
  onUpvoteIssue: (id: string) => void;
  onUpdateStatus: (id: string, newStatus: IssueStatus) => void;
  onNavigateToReport: () => void;
}

// Convert 0-100 percentage coordinates from the report screen's mini map click 
// into real geographic coordinates inside the bounds of India.
// If the coordinates are already real (e.g. mock issues), keep them as is.
const getGeoCoords = (lat: number, lng: number): [number, number] => {
  if (lat > 6 && lat < 38 && lng > 68 && lng < 98) {
    return [lat, lng];
  }
  // Mapping percentage (0-100):
  // Lat: 36.0 (North) to 8.0 (South)
  // Lng: 68.0 (West) to 97.0 (East)
  const mappedLat = 36.0 - (lat / 100) * (36.0 - 8.0);
  const mappedLng = 68.0 + (lng / 100) * (97.0 - 68.0);
  return [mappedLat, mappedLng];
};

export default function MapScreen({ issues, onUpvoteIssue, onUpdateStatus, onNavigateToReport }: MapScreenProps) {
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState<number>(0);

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersGroupRef = useRef<any>(null);

  const selectedIssue = issues.find(i => i.id === selectedIssueId);

  // Helper colors for status
  const getStatusColor = (status: IssueStatus) => {
    switch (status) {
      case 'Resolved':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900';
      case 'In Progress':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-900';
      case 'Pending':
      default:
        return 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300 border-red-200 dark:border-red-900';
    }
  };

  const getStatusIcon = (status: IssueStatus) => {
    switch (status) {
      case 'Resolved': return <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />;
      case 'In Progress': return <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin-slow" />;
      case 'Pending': return <Clock className="w-3.5 h-3.5 text-red-500" />;
    }
  };

  // Helper function to update visible issue count inside visible map bounds
  const updateVisibleCount = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    try {
      const bounds = map.getBounds();
      const count = issues.filter(issue => {
        const [lat, lng] = getGeoCoords(issue.lat, issue.lng);
        const isInside = bounds.contains([lat, lng]);

        // Filter match
        let isMatch = true;
        if (activeFilter === 'Resolved') {
          isMatch = issue.status === 'Resolved';
        } else if (activeFilter !== 'All') {
          isMatch = issue.priority === activeFilter && issue.status !== 'Resolved';
        }

        return isInside && isMatch;
      }).length;

      setVisibleCount(count);
    } catch (e) {
      console.warn("Could not calculate visible bounds yet:", e);
    }
  };

  // Setup/Render Leaflet Map and keep it in sync with issues & active filter
  useEffect(() => {
    if (!mapRef.current) return;

    const L = (window as any).L;
    if (!L) {
      console.error("Leaflet.js is missing from window global object.");
      return;
    }

    // Initialize Map instance if it does not exist yet
    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        zoomControl: true,
        scrollWheelZoom: true,
        attributionControl: false
      }).setView([20.5937, 78.9629], 5); // Default Center: India, Zoom: 5

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
      }).addTo(map);

      // Add Attribution at bottom-left or custom
      L.control.attribution({ prefix: false }).addAttribution('&copy; OpenStreetMap').addTo(map);

      mapInstanceRef.current = map;
      markersGroupRef.current = L.layerGroup().addTo(map);

      // Listen to map pan/zoom changes to update visible count badge
      map.on('moveend', updateVisibleCount);
      map.on('zoomend', updateVisibleCount);
    }

    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;

    // Clear previous markers
    markersGroup.clearLayers();

    // Render markers of filtered issues
    const activeFiltered = issues.filter(issue => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Resolved') return issue.status === 'Resolved';
      return issue.priority === activeFilter && issue.status !== 'Resolved';
    });

    activeFiltered.forEach(issue => {
      const [lat, lng] = getGeoCoords(issue.lat, issue.lng);

      // Determine marker color based on category
      let markerColor = '#22c55e'; // default Low (green)
      if (issue.status === 'Resolved') {
        markerColor = '#10b981'; // Resolved (emerald)
      } else if (issue.priority === 'Critical') {
        markerColor = '#ef4444'; // Critical (red)
      } else if (issue.priority === 'High') {
        markerColor = '#f97316'; // High (orange)
      } else if (issue.priority === 'Medium') {
        markerColor = '#eab308'; // Medium (yellow)
      }

      const severityColorHex = issue.severity >= 8 
        ? '#ef4444' 
        : issue.severity >= 5 
          ? '#f97316' 
          : '#22c55e';

      const formattedDate = new Date(issue.createdAt).toLocaleDateString(undefined, { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });

      // Construct a premium HTML template inside Leaflet Popup
      const popupHtml = `
        <div style="font-family: 'Inter', sans-serif; padding: 4px; min-width: 200px; line-height: 1.45;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 6px; margin-bottom: 6px;">
            <strong style="font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 700; color: #1e293b; letter-spacing: -0.02em;">${issue.type}</strong>
            <span style="font-size: 9px; font-weight: 800; padding: 1.5px 5px; border-radius: 4px; background-color: ${
              issue.severity >= 8 ? 'rgba(239, 68, 68, 0.1)' : issue.severity >= 5 ? 'rgba(249, 115, 22, 0.1)' : 'rgba(34, 197, 94, 0.1)'
            }; color: ${severityColorHex}; border: 1px solid rgba(226, 232, 240, 0.1);">${issue.severity}/10</span>
          </div>
          <p style="margin: 0 0 8px 0; font-size: 11px; color: #475569; font-weight: 400; line-height: 1.4;">"${issue.aiDescription || issue.userDescription || 'No description provided.'}"</p>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; border-top: 1px solid #f8fafc; padding-top: 6px; margin-bottom: 2px;">
            <div>
              <span style="display: block; font-size: 8px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em;">Status</span>
              <span style="font-size: 10px; font-weight: 600; color: ${issue.status === 'Resolved' ? '#10b981' : '#f97316'}">${issue.status}</span>
            </div>
            <div>
              <span style="display: block; font-size: 8px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em;">ID</span>
              <span style="font-size: 10px; font-family: monospace; font-weight: 600; color: #334155;">#${issue.id.replace('issue-', '')}</span>
            </div>
          </div>
          <div style="font-size: 8.5px; color: #94a3b8; padding-top: 4px; border-top: 1px solid #f1f5f9; margin-top: 4px; font-weight: 500;">
            Reported: ${formattedDate}
          </div>
        </div>
      `;

      // Define circle marker
      const marker = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: markerColor,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95
      });

      marker.bindPopup(popupHtml, {
        closeButton: true,
        offset: L.point(0, -4)
      });

      // Synchronize selection state in sidebars too
      marker.on('click', () => {
        setSelectedIssueId(issue.id);
        // Pan map slightly to center on marker
        map.panTo([lat, lng]);
      });

      marker.addTo(markersGroup);
    });

    // Run dynamic count of visible pins inside active boundaries
    updateVisibleCount();

  }, [issues, activeFilter]);

  // Handle zooming / panning to active issues on select from list or map
  const zoomToIssue = (issue: CivicIssue) => {
    setSelectedIssueId(issue.id);
    const map = mapInstanceRef.current;
    if (map) {
      const [lat, lng] = getGeoCoords(issue.lat, issue.lng);
      map.setView([lat, lng], 13, { animate: true, duration: 1 });
    }
  };

  // Statistics filter metadata counts
  const filterOptions = [
    { name: 'All', count: issues.length, color: '#6366f1', borderClass: 'border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 text-indigo-700 dark:text-indigo-300' },
    { name: 'Critical', count: issues.filter(i => i.priority === 'Critical' && i.status !== 'Resolved').length, color: '#ef4444', borderClass: 'border-red-200 dark:border-red-900/60 bg-red-50/40 text-red-700 dark:text-red-300' },
    { name: 'High', count: issues.filter(i => i.priority === 'High' && i.status !== 'Resolved').length, color: '#f97316', borderClass: 'border-orange-200 dark:border-orange-900/60 bg-orange-50/40 text-orange-700 dark:text-orange-300' },
    { name: 'Medium', count: issues.filter(i => i.priority === 'Medium' && i.status !== 'Resolved').length, color: '#eab308', borderClass: 'border-yellow-200 dark:border-yellow-900/60 bg-yellow-50/40 text-yellow-700 dark:text-yellow-300' },
    { name: 'Low', count: issues.filter(i => i.priority === 'Low' && i.status !== 'Resolved').length, color: '#22c55e', borderClass: 'border-green-200 dark:border-green-900/60 bg-green-50/40 text-green-700 dark:text-green-300' },
    { name: 'Resolved', count: issues.filter(i => i.status === 'Resolved').length, color: '#10b981', borderClass: 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 text-emerald-700 dark:text-emerald-300' },
  ];

  const activeFilteredIssues = issues.filter(issue => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Resolved') return issue.status === 'Resolved';
    return issue.priority === activeFilter && issue.status !== 'Resolved';
  });

  return (
    <div className="max-w-7xl mx-auto space-y-5 animate-fade-in" id="map-screen">
      
      {/* SCREEN HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <MapIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Interactive Civic Map
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time geospatial grid representing issues submitted by community members across municipal regions.
          </p>
        </div>
        <button
          onClick={onNavigateToReport}
          className="self-start md:self-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer uppercase tracking-wider"
        >
          <MapPin className="w-4 h-4" /> Report New Issue Here
        </button>
      </div>

      {/* REACTION FILTER ROW */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            <Filter className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Filter Issues dynamically
          </div>
          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
            Click filters to toggle pins rendering on the Leaflet grid
          </span>
        </div>

        {/* Dynamic Category Toggle Buttons */}
        <div className="flex flex-wrap gap-2">
          {filterOptions.map((opt) => {
            const isActive = activeFilter === opt.name;
            return (
              <button
                key={opt.name}
                onClick={() => {
                  setActiveFilter(opt.name);
                  setSelectedIssueId(null); // Clear sidebar choice to prevent mismatches
                }}
                className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 border transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-slate-900 border-slate-900 text-white dark:bg-slate-100 dark:border-slate-100 dark:text-slate-950 font-bold shadow-sm scale-[1.02]'
                    : `${opt.borderClass} hover:bg-slate-100 dark:hover:bg-slate-800/80`
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: opt.color }} />
                <span>{opt.name}</span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                  isActive 
                    ? 'bg-white/20 dark:bg-slate-900/10 text-white dark:text-slate-950 font-bold' 
                    : 'bg-slate-200/50 dark:bg-slate-850 text-slate-500 dark:text-slate-400 font-semibold'
                }`}>
                  {opt.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* LEAFLET MAP ELEMENT CONTAINER */}
        <div className="lg:col-span-8 flex flex-col h-full min-h-[450px]">
          <div className="relative w-full h-[calc(100vh-270px)] md:h-[calc(100vh-220px)] min-h-[450px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-slate-50 dark:bg-[#0f172a]">
            
            {/* Actual Leaflet Map Hook Mount Point */}
            <div ref={mapRef} className="w-full h-full z-0" />

            {/* Empty State Overlay */}
            {activeFilteredIssues.length === 0 && (
              <div className="absolute inset-0 z-10 bg-slate-50/95 dark:bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-64 max-w-full mb-6 text-slate-300 dark:text-slate-800">
                  <svg viewBox="0 0 400 150" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
                    <path d="M10 150 V90 H50 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M40 150 V60 H90 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M80 150 V100 H120 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M120 150 V40 H170 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M160 150 V80 H200 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M200 150 V50 H250 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M240 150 V110 H280 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M270 150 V70 H320 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M310 150 V95 H350 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M340 150 V55 H390 V150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <line x1="0" y1="149" x2="400" y2="149" stroke="currentColor" strokeWidth="2" />
                    <circle cx="145" cy="20" r="4" fill="#0ea5e9" className="animate-pulse" />
                    <line x1="145" y1="24" x2="145" y2="40" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="2 2" />
                  </svg>
                </div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wide">
                  No {activeFilter} Issues Found
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 max-w-xs leading-relaxed font-medium">
                  The neighborhood map is currently clear of reports with this filter. Be the first to report one below!
                </p>
                <button
                  onClick={onNavigateToReport}
                  className="mt-5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-lg transition-all flex items-center gap-1 shadow-md hover:scale-105 active:scale-95 cursor-pointer uppercase tracking-wider"
                >
                  Be the first to report one <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* FLOATING ACTIVE COUNT BADGE */}
            <div className="absolute top-3 left-3 z-[400] bg-indigo-600/95 dark:bg-indigo-500/95 text-white px-3.5 py-2 rounded-full text-[11px] font-bold shadow-md flex items-center gap-2 backdrop-blur-sm pointer-events-none border border-indigo-400/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{visibleCount} active issues visible in this viewport</span>
            </div>

            {/* FLOATING LEGEND PANEL */}
            <div className="absolute bottom-3 right-3 z-[400] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3 py-2.5 rounded-xl text-[10px] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-lg max-w-[160px] pointer-events-auto">
              <span className="font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider block text-[9px]">Map Legend</span>
              <div className="flex flex-col gap-1 font-semibold">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] block" />
                  <span>Critical (#ef4444)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f97316] block" />
                  <span>High (#f97316)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#eab308] block" />
                  <span>Medium (#eab308)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] block" />
                  <span>Low (#22c55e)</span>
                </div>
                <div className="flex items-center gap-1.5 border-t border-slate-100 dark:border-slate-800 pt-1 mt-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] block" />
                  <span>Resolved (#10b981)</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* SIDEBAR CONTAINER DETAIL VIEW */}
        <div className="lg:col-span-4 flex flex-col justify-stretch">
          <AnimatePresence mode="wait">
            {selectedIssue ? (
              <motion.div
                key={selectedIssue.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-sm flex flex-col h-full space-y-4"
              >
                {/* Image header with relative close button */}
                <div className="relative">
                  <div className="aspect-video rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    {selectedIssue.imageUrl ? (
                      <img
                        src={selectedIssue.imageUrl}
                        alt={selectedIssue.type}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                        No Photo Available
                      </div>
                    )}
                  </div>
                  {/* Status Overlay Badge */}
                  <span className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[9px] font-bold border flex items-center gap-1 shadow-md bg-white dark:bg-slate-900 ${getStatusColor(selectedIssue.status)}`}>
                    {getStatusIcon(selectedIssue.status)}
                    {selectedIssue.status}
                  </span>
                  
                  {/* Close Sidepanel button */}
                  <button
                    onClick={() => setSelectedIssueId(null)}
                    className="absolute top-2.5 left-2.5 p-1.5 bg-slate-950/70 text-white rounded-full hover:bg-slate-900 transition-colors cursor-pointer"
                    title="Clear Selection"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Info and Descriptions */}
                <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[350px] pr-1 scrollbar-thin">
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="text-base font-bold tracking-tight text-slate-800 dark:text-slate-100">
                        {selectedIssue.type}
                      </h3>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Severity</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                          selectedIssue.severity >= 8 
                            ? 'bg-red-500/10 text-red-600 dark:text-red-400' 
                            : selectedIssue.severity >= 5 
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' 
                              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        }`}>
                          {selectedIssue.severity}/10
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-indigo-600 dark:text-indigo-400" />
                      <span className="truncate">{selectedIssue.locationName}</span>
                    </p>
                  </div>

                  {/* AI Scanner Summary card */}
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-lg space-y-1 text-xs border border-slate-150 dark:border-slate-850">
                    <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase block flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      AI Generated Report Description
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed text-[11px]">
                      "{selectedIssue.aiDescription}"
                    </p>
                  </div>

                  {/* Custom human notes description */}
                  {selectedIssue.userDescription && (
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block">Reporter Feedback Notes</span>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic bg-slate-50/50 dark:bg-slate-900/50 p-2 rounded">
                        "{selectedIssue.userDescription}"
                      </p>
                    </div>
                  )}

                  {/* Metadata coordinates and date */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 dark:text-slate-500">
                    <div>
                      <span className="block font-medium uppercase tracking-wider text-[8px]">Submitted By</span>
                      <span className="font-bold text-slate-600 dark:text-slate-300">{selectedIssue.reporterName || 'Civic Guest'}</span>
                    </div>
                    <div>
                      <span className="block font-medium uppercase tracking-wider text-[8px]">Date Logged</span>
                      <span className="font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(selectedIssue.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  {/* Suggested recommended solution details */}
                  {selectedIssue.suggestedAction && (
                    <div className="p-3 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-xl border border-dashed border-emerald-500/20 text-[11px]">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-0.5">Recommended Maintenance Fix</span>
                      <p className="text-slate-600 dark:text-slate-300 italic">{selectedIssue.suggestedAction}</p>
                    </div>
                  )}
                </div>

                {/* Administrative Controls & Upvote button */}
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Municipal Authority Actions:
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {(['Pending', 'In Progress', 'Resolved'] as IssueStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateStatus(selectedIssue.id, st)}
                          className={`py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                            selectedIssue.status === st
                              ? st === 'Resolved'
                                ? 'bg-emerald-500 text-slate-950 font-extrabold'
                                : st === 'In Progress'
                                  ? 'bg-amber-500 text-slate-950 font-extrabold'
                                  : 'bg-red-500 text-white font-extrabold'
                              : 'bg-slate-100 dark:bg-slate-950 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-850'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-bold">
                      <ThumbsUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>{selectedIssue.upvotes} upvotes</span>
                    </span>
                    <button
                      onClick={() => onUpvoteIssue(selectedIssue.id)}
                      className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <ThumbsUp className="w-3.5 h-3.5 fill-current" /> Upvote Issue
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-sm text-center flex flex-col items-center justify-center h-full min-h-[350px]">
                <MapPin className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-2.5 animate-bounce" />
                <h4 className="font-bold tracking-tight text-slate-700 dark:text-slate-200 text-sm">Select an Issue Marker</h4>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[220px] mx-auto leading-relaxed">
                  Click on any colored circle pin on the Leaflet map to inspect reports, AI classifications, and live statuses.
                </p>
                
                {activeFilteredIssues.length > 0 && (
                  <div className="mt-4 w-full space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block text-left mb-1">Active list in filter:</span>
                    {activeFilteredIssues.slice(0, 4).map(issue => (
                      <button
                        key={issue.id}
                        onClick={() => zoomToIssue(issue)}
                        className="w-full text-left p-2 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-lg text-xs flex items-center justify-between hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 group transition-all cursor-pointer"
                      >
                        <span className="truncate font-semibold text-slate-700 dark:text-slate-300 max-w-[170px]">{issue.type} — {issue.locationName}</span>
                        <span className="flex items-center text-[10px] text-indigo-600 dark:text-indigo-400 gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          Zoom <ChevronRight className="w-3 h-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
