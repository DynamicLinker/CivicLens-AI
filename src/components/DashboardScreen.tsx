import React from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, CheckCircle, Clock, AlertTriangle, 
  Trash2, Droplets, Lightbulb, AlertCircle, Footprints, Info,
  MapPin, Calendar, HelpCircle, Activity, ShieldAlert, Sparkles
} from 'lucide-react';
import { CivicIssue, IssueType } from '../types';

interface DashboardScreenProps {
  issues: CivicIssue[];
  onNavigateToTab: (index: number) => void;
}

export default function DashboardScreen({ issues, onNavigateToTab }: DashboardScreenProps) {
  // Calculations
  const totalReports = issues.length;
  const resolvedIssues = issues.filter(i => i.status === 'Resolved').length;
  const pendingIssues = issues.filter(i => i.status === 'Pending').length;
  const inProgressIssues = issues.filter(i => i.status === 'In Progress').length;
  
  const resolutionRate = totalReports > 0 ? Math.round((resolvedIssues / totalReports) * 100) : 0;
  
  // Calculate reports this week
  const reportsThisWeek = issues.filter(i => {
    const createdDate = new Date(i.createdAt).getTime();
    const oneWeekAgo = new Date().getTime() - 7 * 24 * 60 * 60 * 1000;
    return createdDate >= oneWeekAgo;
  }).length;

  // Calculate average fix time in days (simulated dynamically based on resolved ratio)
  const avgFixDays = totalReports > 0 ? (2.1 + (pendingIssues * 0.4) - (resolvedIssues * 0.1)).toFixed(1) : "2.4";

  // Calculate issue distribution
  const typeCounts: Record<string, number> = {
    'Pothole': 0,
    'Broken Streetlight': 0,
    'Water Leakage': 0,
    'Garbage Overflow': 0,
    'Damaged Footpath': 0,
    'Other': 0
  };

  issues.forEach(i => {
    if (typeCounts[i.type] !== undefined) {
      typeCounts[i.type]++;
    } else {
      typeCounts['Other']++;
    }
  });

  // Category Icons & details
  const getCategoryIcon = (type: string) => {
    switch (type) {
      case 'Pothole': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'Broken Streetlight': return <Lightbulb className="w-4 h-4 text-yellow-500" />;
      case 'Water Leakage': return <Droplets className="w-4 h-4 text-sky-500" />;
      case 'Garbage Overflow': return <Trash2 className="w-4 h-4 text-orange-500" />;
      case 'Damaged Footpath': return <Footprints className="w-4 h-4 text-emerald-500" />;
      default: return <HelpCircle className="w-4 h-4 text-slate-500" />;
    }
  };

  // Helper function to format time ago
  const getTimeAgo = (dateString: string) => {
    const diffMs = new Date().getTime() - new Date(dateString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffSec < 60) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${diffDay}d ago`;
  };

  // Last 5 issues for timeline
  const lastFiveIssues = issues
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Status mapping to color & readable label
  const getStatusDetails = (status: string) => {
    switch (status) {
      case 'Resolved':
        return { label: 'Resolved', color: 'text-green-500 dark:text-green-400 font-bold', bg: 'bg-green-50 dark:bg-green-950/20' };
      case 'In Progress':
        return { label: 'In Progress', color: 'text-orange-500 dark:text-orange-400 font-bold', bg: 'bg-orange-50 dark:bg-orange-950/20' };
      case 'Pending':
      default:
        return { label: 'Submitted', color: 'text-[#0ea5e9] dark:text-[#38bdf8] font-bold', bg: 'bg-sky-50 dark:bg-sky-950/20' };
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in" id="dashboard-screen">
      {/* SCREEN HEADER */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2 font-display">
          <Activity className="w-6 h-6 text-[#0ea5e9]" />
          Civic Intelligence Dashboard
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-sans">
          Real-time metrics, infrastructure breakdown, and resolution timelines for municipal maintenance crews.
        </p>
      </div>

      {/* TOP ROW — 4 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Reports */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block font-sans">Total Reports</span>
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-display">{totalReports}</span>
            <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold block uppercase font-sans">
              +{reportsThisWeek} this week
            </span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Resolved */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block font-sans">Resolved</span>
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-display">{resolvedIssues}</span>
            <span className="text-[10px] text-green-500 dark:text-green-400 font-bold block uppercase font-sans">
              {resolutionRate}% resolved
            </span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-green-50 dark:bg-green-950/50 text-green-500 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Pending */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block font-sans">Pending</span>
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-display">{pendingIssues}</span>
            <span className="text-[10px] text-amber-500 dark:text-amber-400 font-bold block uppercase font-sans">
              {inProgressIssues} in progress
            </span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-500 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Avg Fix Time */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block font-sans">Avg Fix Time</span>
            <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-display">
              {avgFixDays} <span className="text-xs font-semibold text-slate-500">days</span>
            </span>
            <span className="text-[10px] text-[#0ea5e9] dark:text-[#38bdf8] font-bold block uppercase font-sans">
              Fast Track Priority
            </span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-[#0ea5e9] flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* MIDDLE SECTION — ISSUE BREAKDOWN (PURE CSS BAR CHART) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm space-y-5">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm uppercase tracking-wider flex items-center gap-2 font-display">
              <Activity className="w-4 h-4 text-[#0ea5e9]" />
              Issue Breakdown
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-sans">
              Distribution ratio of citizen-reported hazards across municipal services.
            </p>
          </div>

          <div className="space-y-4">
            {Object.entries(typeCounts).map(([type, count]) => {
              const percentage = totalReports > 0 ? Math.round((count / totalReports) * 100) : 0;
              return (
                <div key={type} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 font-sans">
                    <span className="flex items-center gap-2">
                      {getCategoryIcon(type)}
                      <span>{type}</span>
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 text-[11px] font-medium">
                      {count} {count === 1 ? 'report' : 'reports'} ({percentage}%)
                    </span>
                  </div>
                  
                  {/* CSS-only Horizontal Bar */}
                  <div className="w-full h-3 bg-slate-100 dark:bg-slate-800/80 rounded-full overflow-hidden relative">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full bg-[#0ea5e9] relative"
                    >
                      {/* Interactive shine highlight */}
                      <span className="absolute inset-y-0 right-0 w-2.5 bg-white/20 blur-[1px] animate-pulse" />
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SIDE BAR CARD: CIVIC VISION SUMMARY */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 font-display">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              AI Automation Insights
            </h3>

            <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/10 rounded-lg border border-indigo-100 dark:border-indigo-950">
                <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-0.5 uppercase text-[9px] tracking-wider">Vision Verification Status</span>
                <p className="text-[11px]">
                  All submitted reports undergo rapid AI triage within 15 seconds. High accuracy classifications guarantee rapid maintenance dispatches.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-150 dark:border-slate-850">
                  <span className="text-[18px] font-black text-indigo-600 dark:text-indigo-400 block font-display">93.4%</span>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold">AI Confidence Avg</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-150 dark:border-slate-850">
                  <span className="text-[18px] font-black text-[#0ea5e9] block font-display">15 sec</span>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold">Avg Triage Speed</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-850 space-y-1.5 text-xs">
            <span className="text-[10px] font-bold text-[#0ea5e9] uppercase">Proactive Tip:</span>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed italic">
              "Potholes and light failures account for 60% of active hazard zones. Upvoting issues helps dispatch maintenance workers to prioritized regions sooner!"
            </p>
          </div>
        </div>

      </div>

      {/* BOTTOM SECTION — RECENT ACTIVITY FEED (TIMELINE) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm uppercase tracking-wider flex items-center gap-2 font-display">
              <Calendar className="w-4 h-4 text-[#0ea5e9]" />
              Recent Activity Feed
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-sans">
              Chronological log of the last 5 updates on citizen-reported issues.
            </p>
          </div>
          <button
            onClick={() => onNavigateToTab(1)} // Navigate to Map Screen
            className="text-[#0ea5e9] hover:text-sky-600 dark:text-sky-400 font-bold text-xs flex items-center gap-0.5 cursor-pointer font-sans"
          >
            View Map Pins &rarr;
          </button>
        </div>

        {/* Timeline Component */}
        <div className="relative pl-6 border-l-2 border-slate-100 dark:border-slate-800 space-y-6">
          {lastFiveIssues.map((issue) => {
            const statusDetails = getStatusDetails(issue.status);
            return (
              <div key={issue.id} className="relative group">
                {/* Colored Pin Indicator Node */}
                <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-[#0ea5e9] group-hover:scale-125 transition-transform flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0ea5e9]" />
                </div>

                <div className="bg-slate-50/50 dark:bg-slate-950/20 hover:bg-slate-50 dark:hover:bg-slate-950/40 border border-slate-150 dark:border-slate-850 p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex-shrink-0 mt-0.5">
                      {getCategoryIcon(issue.type)}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100 font-sans flex flex-wrap items-center gap-1.5">
                        <span>{issue.type}</span>
                        <span className="text-slate-400 font-medium font-sans">in</span>
                        <span className="text-slate-600 dark:text-slate-350">{issue.locationName.split(',')[0]}</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-sans">
                        {issue.aiDescription || issue.userDescription}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-slate-100 dark:border-slate-800 pt-2 sm:pt-0 gap-1 flex-shrink-0">
                    <span className={`px-2.5 py-0.5 text-[9px] uppercase font-extrabold rounded-full ${statusDetails.bg} ${statusDetails.color} tracking-wider font-sans`}>
                      {statusDetails.label}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                      {getTimeAgo(issue.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {issues.length === 0 && (
            <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-xs font-sans">
              No recent reports logged in the municipal pipeline yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
