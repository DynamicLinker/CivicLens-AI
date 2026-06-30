import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface OnboardingSplashProps {
  onComplete: () => void;
}

export default function OnboardingSplash({ onComplete }: OnboardingSplashProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Progress bar animation over 2.5s to leave 0.5s for exit transition
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1.25; // 100 / (2500ms / 30ms) = 1.25 per tick
      });
    }, 30);

    const timeout = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white font-sans overflow-hidden">
      <div className="max-w-md w-full px-6 flex flex-col items-center text-center space-y-8">
        
        {/* Animated Logo Container */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative flex items-center justify-center w-36 h-36 bg-slate-900/60 rounded-full border border-slate-800 shadow-2xl shadow-[#0ea5e9]/10"
        >
          {/* Pulsing ring */}
          <div className="absolute inset-0 rounded-full bg-[#0ea5e9]/10 animate-ping opacity-75" />
          
          {/* Custom SVG logo: a magnifying glass over a location pin */}
          <svg viewBox="0 0 100 100" className="w-20 h-20 relative z-10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="pinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0ea5e9" />
              </linearGradient>
            </defs>
            {/* Location Pin */}
            <motion.path 
              d="M50 12 C32 12, 18 26, 18 44 C18 64, 50 88, 50 88 C50 88, 82 64, 82 44 C82 26, 68 12, 50 12 Z" 
              fill="url(#pinGrad)"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6, type: "spring" }}
            />
            {/* White center of pin */}
            <circle cx="50" cy="40" r="12" fill="#ffffff" />
            {/* Magnifying Glass overlay */}
            <motion.circle 
              cx="54" 
              cy="44" 
              r="16" 
              stroke="#0f172a" 
              strokeWidth="4" 
              fill="rgba(14, 165, 233, 0.2)"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            />
            <motion.line 
              x1="66" 
              y1="56" 
              x2="78" 
              y2="68" 
              stroke="#0f172a" 
              strokeWidth="4" 
              strokeLinecap="round"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.4 }}
            />
          </svg>
        </motion.div>

        {/* Title & Tagline */}
        <div className="space-y-3">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-3xl font-bold tracking-tight font-display text-white"
          >
            CivicLens <span className="text-[#0ea5e9]">AI</span>
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="text-slate-400 font-sans text-sm tracking-wide font-medium"
          >
            "Snap it. Report it. Watch it get fixed."
          </motion.p>
        </div>

        {/* Loading Bar */}
        <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden relative">
          <div 
            className="h-full bg-[#0ea5e9] transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-[10px] uppercase tracking-widest text-slate-500 font-mono font-bold"
        >
          Initializing Civic Vision Modules...
        </motion.div>
      </div>
    </div>
  );
}
