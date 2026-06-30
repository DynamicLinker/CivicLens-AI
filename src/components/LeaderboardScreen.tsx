import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Trophy, Star, Award, Zap, Sparkles, User, Flame, ArrowUp, ChevronRight
} from 'lucide-react';
import { Reporter } from '../types';

interface LeaderboardScreenProps {
  reporters: Reporter[];
  guestScore: number;
  guestSubmissionsCount: number;
}

// Sub-component for score counting up from 0 to target over 1s
const CountUp = ({ to }: { to: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = to;
    if (end === 0) {
      setCount(0);
      return;
    }
    const duration = 1000; // 1 second
    const startTime = performance.now();
    
    let animationFrameId: number;
    
    const updateCount = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing out quadratic
      const easeProgress = progress * (2 - progress);
      setCount(Math.floor(easeProgress * end));
      
      if (progress < 1) {
        animationFrameId = requestAnimationFrame(updateCount);
      } else {
        setCount(end);
      }
    };
    
    animationFrameId = requestAnimationFrame(updateCount);
    return () => cancelAnimationFrame(animationFrameId);
  }, [to]);
  
  return <>{count}</>;
};

export default function LeaderboardScreen({ reporters, guestScore, guestSubmissionsCount }: LeaderboardScreenProps) {
  
  // Dynamic badge system based on score:
  // Newcomer (0-50pts) | Reporter (51-200pts) | Hero (201-500pts) | Legend (500+pts)
  const getBadgeDetails = (score: number) => {
    if (score <= 50) {
      return { name: 'Newcomer', icon: '🌱', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' };
    } else if (score <= 200) {
      return { name: 'Reporter', icon: '📢', color: 'bg-sky-100 text-[#0ea5e9] dark:bg-sky-950/40 dark:text-[#38bdf8] border border-sky-200/30' };
    } else if (score <= 500) {
      return { name: 'Hero', icon: '🛡️', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/30' };
    } else {
      return { name: 'Legend', icon: '👑', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/30 animate-pulse font-extrabold' };
    }
  };

  // Colored Avatar background picker from initials
  const getAvatarBg = (name: string) => {
    const colors = [
      'bg-rose-500 text-white',
      'bg-orange-500 text-white',
      'bg-amber-500 text-white',
      'bg-emerald-500 text-white',
      'bg-teal-500 text-white',
      'bg-sky-500 text-white',
      'bg-blue-500 text-white',
      'bg-indigo-500 text-white',
      'bg-purple-500 text-white',
      'bg-fuchsia-500 text-white',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx = Math.abs(hash) % colors.length;
    return colors[idx];
  };

  // Get single-letter initials
  const getInitial = (name: string) => {
    return name.trim().charAt(0).toUpperCase();
  };

  // Construct Guest reporter object
  const guestReporter: Reporter = {
    id: 'guest-user',
    name: 'You (Local Guardian)',
    avatarUrl: '', // Will use initial generator
    score: guestScore,
    reportsSubmitted: guestSubmissionsCount,
    reportsResolved: Math.max(0, guestSubmissionsCount - 1), // assume some are resolved
    badges: [],
    rank: 0,
  };

  // Merge, Sort, and Rank
  const combinedList = [...reporters, guestReporter]
    .sort((a, b) => b.score - a.score)
    .map((rep, idx) => ({
      ...rep,
      rank: idx + 1
    }));

  // Find user's dynamic standing
  const userStanding = combinedList.find(r => r.id === 'guest-user') || guestReporter;
  const userRank = userStanding.rank || combinedList.length;

  const topTen = combinedList.slice(0, 10);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" id="leaderboard-screen">
      
      {/* SCREEN HEADER */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2 font-display">
          <Trophy className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          Top Civic Heroes 🏆
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-sans">
          Honoring hyperlocal community builders based on photo-reports, AI Vision confidence validation, and rapid resolutions.
        </p>
      </div>

      {/* YOUR STATS CARD (TOP) */}
      <div className="p-6 bg-gradient-to-r from-indigo-50 via-indigo-50/30 to-transparent dark:from-indigo-950/40 dark:via-indigo-950/10 dark:to-transparent border border-indigo-150 dark:border-indigo-900/50 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          {/* Avatar initials for User */}
          <div className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xl border-4 border-white dark:border-slate-800 shadow-md">
            YG
          </div>
          <div className="space-y-0.5">
            <h3 className="font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2 font-sans text-sm sm:text-base">
              You (Local Guardian)
              <span className="text-xs bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 px-3 py-0.5 rounded-full font-bold">
                Rank #{userRank}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-sans">
              <Zap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Keep reporting community issues using AI to increase your ranking!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-center sm:text-right font-sans">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Total Points</span>
            <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-display flex items-baseline justify-end gap-1">
              <CountUp to={guestScore} /> <span className="text-xs font-bold text-slate-400">XP</span>
            </span>
          </div>
          <div className="text-center sm:text-right font-sans">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Submissions</span>
            <span className="text-2xl font-black text-slate-800 dark:text-slate-100 font-display">
              {guestSubmissionsCount}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEADERBOARD STANDINGS (TOP 10) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-150 dark:border-slate-800 pb-3 font-display">
              Municipal Leader Tally
            </h3>
          </div>

          <div className="space-y-3 flex-1">
            {topTen.map((reporter) => {
              const isGuest = reporter.id === 'guest-user';
              const badge = getBadgeDetails(reporter.score);
              const avatarClass = getAvatarBg(reporter.name);

              return (
                <div 
                  key={reporter.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-4 transition-all hover:shadow-sm ${
                    isGuest
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-500/30 dark:border-indigo-900/40'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 hover:border-slate-300 dark:hover:border-slate-800'
                  }`}
                >
                  {/* Rank & Avatar Initials with name */}
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Rank styling with medals for top 3 */}
                    <div className="w-8 flex-shrink-0 text-center font-black text-sm">
                      {reporter.rank === 1 ? (
                        <span className="text-xl" title="1st Place">🥇</span>
                      ) : reporter.rank === 2 ? (
                        <span className="text-xl" title="2nd Place">🥈</span>
                      ) : reporter.rank === 3 ? (
                        <span className="text-xl" title="3rd Place">🥉</span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500 text-xs">#{reporter.rank}</span>
                      )}
                    </div>

                    {/* Avatar generated from first letter with colored bg */}
                    <div className={`w-10 h-10 rounded-full ${avatarClass} flex items-center justify-center font-bold text-sm tracking-wide shadow-sm border-2 border-white dark:border-slate-800 flex-shrink-0`}>
                      {getInitial(reporter.name)}
                    </div>

                    <div className="min-w-0">
                      <p className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100 truncate flex items-center gap-1.5 font-sans">
                        <span>{reporter.name}</span>
                        {isGuest && (
                          <span className="text-[8px] bg-indigo-600 text-white px-1.5 py-0.2 rounded font-extrabold uppercase">
                            You
                          </span>
                        )}
                      </p>
                      
                      {/* Badge info based on points */}
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md flex items-center gap-0.5 ${badge.color}`}>
                          <span>{badge.icon}</span>
                          <span>{badge.name}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right scores/statistics */}
                  <div className="flex items-center gap-5 text-right flex-shrink-0">
                    <div className="hidden sm:block font-sans text-right">
                      <span className="text-[8px] text-slate-400 uppercase font-semibold block tracking-wider">Reports</span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400 block">
                        {reporter.reportsSubmitted} subm · {reporter.reportsResolved} res
                      </span>
                    </div>

                    <div className="font-sans">
                      <span className="text-xs font-black text-slate-800 dark:text-slate-100 block">
                        <CountUp to={reporter.score} /> <span className="text-[10px] font-bold text-slate-400">XP</span>
                      </span>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

        {/* REPUTATION MILESTONES / XP SYSTEM EXPLANATION */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="space-y-1.5 border-b border-slate-150 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm uppercase tracking-wider flex items-center gap-2 font-display">
                <Star className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Badge Milestones
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-sans">
                Climb the standings and earn premium civic titles representing your municipal authority:
              </p>
            </div>

            {/* Badges Milestones list */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-lg">🌱</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Newcomer</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">0 - 50 XP</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-sky-50/40 dark:bg-sky-950/10 border border-sky-100 dark:border-sky-950">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-lg">📢</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Reporter</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">51 - 200 XP</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-950">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-lg">🛡️</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Hero</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">201 - 500 XP</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50/40 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-950">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-lg">👑</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Legend</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">500+ XP</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-indigo-50/30 dark:bg-indigo-950/20 border border-dashed border-indigo-200 dark:border-indigo-900 rounded-xl space-y-2 text-center">
            <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block flex items-center justify-center gap-1">
              <Flame className="w-3 h-3 text-amber-500 animate-bounce" />
              Weekly Mayor Award
            </span>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">"Outstanding Citizen Shield"</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[200px] mx-auto leading-relaxed">
              Elena Rostova currently leads Sunday's tally. Log visual reports today to overtake her!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
