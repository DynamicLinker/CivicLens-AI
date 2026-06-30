import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Award } from 'lucide-react';

interface ReportSuccessOverlayProps {
  reportId: string;
  onClose: () => void;
}

export default function ReportSuccessOverlay({ reportId, onClose }: ReportSuccessOverlayProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 2200); // Auto dismiss after 2.2s
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md text-white select-none">
      <div className="flex flex-col items-center text-center space-y-6 max-w-sm px-6">
        
        {/* Checkmark circle & path animation */}
        <div className="relative">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 150, damping: 12, delay: 0.1 }}
            className="w-24 h-24 rounded-full bg-emerald-500/15 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 relative"
          >
            {/* Pulsing ring */}
            <motion.div 
              initial={{ opacity: 0.5, scale: 0.8 }}
              animate={{ opacity: 0, scale: 1.5 }}
              transition={{ duration: 1, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border border-emerald-500"
            />
            
            {/* Animated check path */}
            <svg className="w-12 h-12 stroke-current" viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <motion.path
                d="M20 6L9 17l-5-5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
              />
            </svg>
          </motion.div>

          {/* Rising "+10 CivicScore" floating badge */}
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.8 }}
            animate={{ y: -60, opacity: [0, 1, 1, 0], scale: 1.1 }}
            transition={{ duration: 1.8, times: [0, 0.2, 0.8, 1], ease: "easeOut" }}
            className="absolute left-1/2 -translate-x-1/2 -top-4 bg-gradient-to-r from-sky-400 to-indigo-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-lg border border-sky-400/20 flex items-center gap-1 whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5" />
            +10 CivicScore
          </motion.div>
        </div>

        {/* Success details */}
        <div className="space-y-2">
          <motion.h2 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-2xl font-black font-display text-white"
          >
            Report #{reportId} Submitted!
          </motion.h2>
          <motion.p 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="text-slate-400 font-sans text-xs tracking-wide"
          >
            Civic verification successful. Maintenance dispatch requested.
          </motion.p>
        </div>
      </div>
    </div>
  );
}
