import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, Map, BarChart3, Trophy, Sun, Moon, Key, 
  Sparkles, ShieldAlert, Eye, EyeOff, Check, X, Info, Bell
} from 'lucide-react';
import { CivicIssue, IssueStatus, Reporter } from './types';
import { INITIAL_ISSUES, INITIAL_REPORTERS } from './data';

// Import Screens
import ReportScreen from './components/ReportScreen';
import MapScreen from './components/MapScreen';
import DashboardScreen from './components/DashboardScreen';
import LeaderboardScreen from './components/LeaderboardScreen';

// Extra Hackathon components
import OnboardingSplash from './components/OnboardingSplash';
import ReportSuccessOverlay from './components/ReportSuccessOverlay';

export default function App() {
  // Navigation State
  const [currentTab, setCurrentTab] = useState<number>(0); // 0: Report, 1: Map, 2: Dashboard, 3: Leaderboard

  // Core App States
  const [issues, setIssues] = useState<CivicIssue[]>(INITIAL_ISSUES);
  const [reporters, setReporters] = useState<Reporter[]>(INITIAL_REPORTERS);
  const [guestScore, setGuestScore] = useState<number>(150); // Starter points for guest
  const [guestSubmissionsCount, setGuestSubmissionsCount] = useState<number>(1); // 1 starting mock issue submitted
  
  // Health / Backend Connectivity State
  const [backendActive, setBackendActive] = useState<boolean>(true);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setBackendActive(!!data.ok))
      .catch(() => setBackendActive(false));
  }, []);

  // Theme Toggle State
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Hackathon Special States
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [successReportId, setSuccessReportId] = useState<string | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(2);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);

  // Sync dark mode class on HTML document root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Action: Add new reported issue from the Report form
  const handleAddNewIssue = (
    newIssueData: Omit<CivicIssue, 'id' | 'createdAt' | 'upvotes' | 'reporterName' | 'status'>,
    autoSwitchTab: boolean = true,
    scoreBonus: number = 0
  ) => {
    const freshId = newIssueData.reportId ? `issue-${newIssueData.reportId}` : `issue-${Date.now()}`;
    const newIssue: CivicIssue = {
      ...newIssueData,
      id: freshId,
      createdAt: new Date().toISOString(),
      upvotes: 1, // Start with self upvote
      reporterName: 'You (Guest User)',
      status: 'Pending',
    };

    setIssues((prev) => [...prev, newIssue]);
    setGuestSubmissionsCount((prev) => prev + 1);
    
    // Gamification points boost
    // +100 base for reporting, +50 bonus if they verified with AI Vision!
    const pointsEarned = (newIssueData.confidence !== undefined ? 150 : 100) + scoreBonus;
    setGuestScore((prev) => prev + pointsEarned);

    // Trigger full-screen success animation overlay
    const displayReportId = newIssueData.reportId || freshId.replace('issue-', '').substring(0, 8).toUpperCase();
    setSuccessReportId(displayReportId);

    // Dynamically increment notifications to show a live activity alert
    setUnreadNotifications((prev) => prev + 1);

    // Switch to Map Screen so they can instantly see their pin dropped on the map!
    if (autoSwitchTab) {
      setTimeout(() => {
        setCurrentTab(1);
      }, 2200);
    }
  };

  // Action: Upvote an issue
  const handleUpvoteIssue = (id: string) => {
    setIssues((prevIssues) =>
      prevIssues.map((issue) => {
        if (issue.id === id) {
          // If the guest is upvoting, add 1 upvote
          // And also reward the guest with +10 points for positive civic engagement!
          setGuestScore((prev) => prev + 10);
          return { ...issue, upvotes: issue.upvotes + 1 };
        }
        return issue;
      })
    );
  };

  // Action: Update issue status (simulate municipality action)
  const handleUpdateStatus = (id: string, newStatus: IssueStatus) => {
    setIssues((prevIssues) =>
      prevIssues.map((issue) => {
        if (issue.id === id) {
          return { ...issue, status: newStatus };
        }
        return issue;
      })
    );
  };

  // Render correct content screen based on currentTab state
  const renderTabContent = () => {
    switch (currentTab) {
      case 0:
        return (
          <ReportScreen
            onSubmitIssue={handleAddNewIssue}
            onViewMap={() => setCurrentTab(1)}
          />
        );
      case 1:
        return (
          <MapScreen
            issues={issues}
            onUpvoteIssue={handleUpvoteIssue}
            onUpdateStatus={handleUpdateStatus}
            onNavigateToReport={() => setCurrentTab(0)}
          />
        );
      case 2:
        return (
          <DashboardScreen
            issues={issues}
            onNavigateToTab={(index) => setCurrentTab(index)}
          />
        );
      case 3:
        return (
          <LeaderboardScreen
            reporters={reporters}
            guestScore={guestScore}
            guestSubmissionsCount={guestSubmissionsCount}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 pb-24 md:pb-6">
      
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/15">
              <svg viewBox="0 0 100 100" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 15 C35 15, 22 28, 22 45 C22 63, 50 85, 50 85 C50 85, 78 63, 78 45 C78 28, 65 15, 50 15 Z" fill="#ffffff" />
                <circle cx="50" cy="41" r="10" fill="#4f46e5" />
                <circle cx="53" cy="44" r="13" stroke="#ffffff" strokeWidth="4" fill="rgba(14, 165, 233, 0.2)" />
                <line x1="62" y1="53" x2="72" y2="63" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-800 dark:text-slate-100 leading-none flex items-center gap-1.5">
                CivicLens <span className="text-indigo-600 dark:text-indigo-400">AI</span>
                <span className="flex h-2 w-2 relative" title="Live connection active">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </h1>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold tracking-wider uppercase mt-0.5">
                Hyperlocal Reporter
              </p>
            </div>
          </div>

          {/* Controls & API Key header */}
          <div className="flex items-center gap-2.5">
            
            {/* Status indicator badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
              {backendActive ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-emerald-600 dark:text-emerald-400">Civic AI Connected</span>
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span className="text-amber-600 dark:text-amber-400">AI Offline</span>
                </>
              )}
            </div>

            {/* Notification Bell with Badge */}
            <div className="relative">
              <button
                onClick={() => {
                  setUnreadNotifications(0);
                  setNotificationsOpen(!notificationsOpen);
                }}
                className="p-2 rounded-xl border border-slate-150 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors relative cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-black animate-bounce">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-4 z-50 space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Activity Alerts</span>
                      <button 
                        onClick={() => setNotificationsOpen(false)}
                        className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                    <div className="space-y-2.5 max-h-60 overflow-y-auto">
                      <div className="flex gap-2.5 text-xs text-slate-600 dark:text-slate-300 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-950 rounded transition-colors">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-100">Issue #CV903X7B Resolved</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Municipal crew filled potholes on Pine Street. Thank you, Citizen!</p>
                        </div>
                      </div>
                      <div className="flex gap-2.5 text-xs text-slate-600 dark:text-slate-300 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-950 rounded transition-colors">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-100">+10 Engagement Points</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Your upvote on Water Leakage at Central Avenue was verified.</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark Mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-150 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
          </div>

        </div>
      </header>

      {/* STAGE CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 py-6">

        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* SHARED FOOTER SECTION */}
      <footer className="w-full text-center py-4 border-t border-slate-100 dark:border-slate-800 text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-widest bg-white/30 dark:bg-slate-900/10 mb-20 md:mb-24">
        Built for Vibe2Ship Hackathon • Powered by Gemini AI • Google AI Studio
      </footer>

      {/* BOTTOM NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 py-2.5 px-6 shadow-2xl md:max-w-md md:mx-auto md:bottom-4 md:rounded-xl md:border">
        <div className="flex justify-between items-center max-w-md mx-auto">
          
          {/* Tab 0: Report */}
          <button
            onClick={() => setCurrentTab(0)}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-all relative ${
              currentTab === 0 
                ? 'text-indigo-600 dark:text-indigo-400 font-bold' 
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Camera className="w-5 h-5" />
            <span className="text-[10px] font-semibold tracking-wider uppercase">Report</span>
            {currentTab === 0 && (
              <motion.span 
                layoutId="navIndicator" 
                className="absolute bottom-[-4px] w-5 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full"
              />
            )}
          </button>

          {/* Tab 1: Map */}
          <button
            onClick={() => setCurrentTab(1)}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-all relative ${
              currentTab === 1 
                ? 'text-indigo-600 dark:text-indigo-400 font-bold' 
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Map className="w-5 h-5" />
            <span className="text-[10px] font-semibold tracking-wider uppercase">Map</span>
            {currentTab === 1 && (
              <motion.span 
                layoutId="navIndicator" 
                className="absolute bottom-[-4px] w-5 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full"
              />
            )}
          </button>

          {/* Tab 2: Dashboard */}
          <button
            onClick={() => setCurrentTab(2)}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-all relative ${
              currentTab === 2 
                ? 'text-indigo-600 dark:text-indigo-400 font-bold' 
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[10px] font-semibold tracking-wider uppercase">Stats</span>
            {currentTab === 2 && (
              <motion.span 
                layoutId="navIndicator" 
                className="absolute bottom-[-4px] w-5 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full"
              />
            )}
          </button>

          {/* Tab 3: Leaderboard */}
          <button
            onClick={() => setCurrentTab(3)}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-all relative ${
              currentTab === 3 
                ? 'text-indigo-600 dark:text-indigo-400 font-bold' 
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[10px] font-semibold tracking-wider uppercase">Rankings</span>
            {currentTab === 3 && (
              <motion.span 
                layoutId="navIndicator" 
                className="absolute bottom-[-4px] w-5 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full"
              />
            )}
          </button>

        </div>
      </nav>



      {/* ONBOARDING SPLASH */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50"
          >
            <OnboardingSplash onComplete={() => setShowSplash(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* SUCCESS OVERLAY */}
      <AnimatePresence>
        {successReportId && (
          <motion.div
            key="success"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
          >
            <ReportSuccessOverlay 
              reportId={successReportId} 
              onClose={() => setSuccessReportId(null)} 
            />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
