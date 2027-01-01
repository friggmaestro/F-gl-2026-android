
import React, { useState } from 'react';
import { calculateArrivalTime } from '../services/timeUtils';
import { MapPin, AlertTriangle, Droplets, Ship, ChevronRight, Clock } from 'lucide-react';

interface DepartureCardProps {
  time: string;
  isNext?: boolean;
  isDetailed?: boolean;
  label?: string;
  requiresBooking?: boolean;
  bookingMessage?: string | null;
  messageType?: 'booking' | 'fuel';
}

const DepartureCard: React.FC<DepartureCardProps> = ({ 
  time, 
  isNext, 
  isDetailed, 
  label, 
  requiresBooking, 
  bookingMessage, 
  messageType = 'booking' 
}) => {
  const arrivalTime = calculateArrivalTime(time);
  const [showTooltip, setShowTooltip] = useState(false);

  // Define styles based on message type
  const isFuel = messageType === 'fuel';
  const Icon = isFuel ? Droplets : AlertTriangle;
  
  // Premium Layout Logic
  const cardBaseClasses = isNext 
    ? "bg-white dark:bg-[#231e2e] shadow-[0_15px_40px_-5px_rgba(124,58,237,0.15)] dark:shadow-[0_15px_40px_-5px_rgba(124,58,237,0.3)] ring-1 ring-brand-500/20 dark:ring-accent-400/30 scale-[1.01]"
    : "bg-gray-50/80 dark:bg-white/5 border border-gray-100 dark:border-white/5 shadow-sm hover:bg-white dark:hover:bg-[#231e2e] hover:shadow-[0_8px_30px_-8px_rgba(124,58,237,0.15)] dark:hover:shadow-[0_8px_30px_-8px_rgba(124,58,237,0.3)] hover:border-brand-200 dark:hover:border-brand-500/30 hover:-translate-y-0.5";

  const zIndexClass = showTooltip ? 'z-40' : (isNext ? 'z-20' : 'z-0 hover:z-30');

  // Optimized font sizes for Detailed vs Standard view to avoid overflow on desktop
  const timeSizeClasses = isDetailed
    ? "text-4xl sm:text-5xl lg:text-6xl" // Slightly tuned down for desktop safety
    : (isNext ? "text-2xl sm:text-5xl" : "text-lg sm:text-3xl opacity-90");

  const arrivalSizeClasses = isDetailed
    ? "text-2xl sm:text-3xl lg:text-4xl" // Slightly tuned down for desktop safety
    : (isNext ? "text-lg sm:text-3xl" : "text-sm sm:text-2xl");

  const bookingBadgeClass = isFuel
    ? "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20"
    : "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20";

  return (
    <div 
      className={`
        relative overflow-visible rounded-[1.25rem] transition-all duration-300 group select-none
        ${cardBaseClasses}
        ${zIndexClass}
      `}
    >
      {isNext ? (
        <>
           <div className="absolute inset-0 rounded-[1.25rem] bg-gradient-to-br from-brand-500/5 via-accent-500/5 to-brand-500/5 animate-[pulse_4s_ease-in-out_infinite] pointer-events-none transition-all-colors duration-500"></div>
           <div className="absolute top-0 bottom-0 left-0 w-1 sm:w-1.5 rounded-l-[1.25rem] bg-gradient-to-b from-accent-400 via-brand-500 to-brand-600 shadow-[0_0_20px_rgba(var(--accent-400),0.5)] transition-all-colors duration-500"></div>
        </>
      ) : (
        <>
           <div className="absolute inset-0 rounded-[1.25rem] bg-gradient-to-br from-transparent via-transparent to-transparent group-hover:from-brand-500/[0.02] group-hover:via-accent-500/[0.02] group-hover:to-brand-500/[0.02] transition-all duration-500 pointer-events-none"></div>
           <div className="absolute top-0 bottom-0 left-0 w-0.5 sm:w-1 rounded-l-[1.25rem] bg-brand-300/50 dark:bg-brand-500/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </>
      )}

      <div className={`relative flex flex-col ${isNext ? (isDetailed ? 'p-4 sm:p-6 lg:p-8 pl-5 sm:pl-8 lg:pl-10' : 'p-3 sm:p-6 pl-4 sm:pl-7') : 'p-3 sm:px-5 sm:py-4'}`}>
        
        <div className="flex justify-between items-start mb-1.5 sm:mb-2">
            <div className="flex items-center gap-1 sm:gap-2">
                {isNext ? (
                    <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-accent-50 dark:bg-accent-500/10 border border-accent-100 dark:border-accent-500/20 backdrop-blur-sm transition-all-colors duration-500">
                        <span className="relative flex h-1 w-1 sm:h-1.5 sm:w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-1 w-1 sm:h-1.5 sm:w-1.5 bg-accent-500"></span>
                        </span>
                        <span className="text-[7px] sm:text-[9px] font-bold uppercase tracking-widest text-accent-700 dark:text-accent-300 transition-all-colors duration-500">
                            Nästa
                        </span>
                    </div>
                ) : (
                     <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-400 dark:text-gray-500" />
                        <span className="text-[8px] sm:text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                            Avgång
                        </span>
                     </div>
                )}
            </div>

            {requiresBooking && (
                <div className="relative">
                    <button 
                         onClick={(e) => { e.stopPropagation(); setShowTooltip(!showTooltip); }}
                         onMouseEnter={() => setShowTooltip(true)}
                         onMouseLeave={() => setShowTooltip(false)}
                         className={`flex items-center gap-1 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full border text-[7px] sm:text-[10px] font-bold uppercase tracking-wide transition-colors cursor-help ${bookingBadgeClass} transition-all-colors duration-500`}
                    >
                        <Icon className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span className="hidden lg:inline">{isFuel ? "Bränsle" : "Bokas"}</span>
                    </button>
                    
                     <div className={`absolute right-0 top-full mt-3 w-56 sm:w-64 bg-[#1a1625] text-white text-xs p-3 sm:p-4 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] z-50 transition-all duration-300 origin-top-right border border-white/10 ring-1 ring-white/5 ${showTooltip ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'}`}>
                        <div className="flex gap-2 sm:gap-3 mb-1">
                            <div className={`p-1.5 sm:p-2 rounded-xl h-fit ${isFuel ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </div>
                            <div>
                                <p className="font-bold font-display text-xs sm:text-sm text-gray-100 mb-0.5">{isFuel ? "Bränsletur" : "Beställningstur"}</p>
                                <p className="text-gray-400 leading-tight text-[9px] sm:text-[11px]">{bookingMessage}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>

        <div className="flex items-center justify-between gap-1 sm:gap-4 lg:gap-6">
            <div className="flex flex-col shrink-0">
                 <span className={`font-display font-bold tracking-tighter leading-none text-brand-900 dark:text-white transition-all whitespace-nowrap ${timeSizeClasses}`}>
                    {time}
                 </span>
            </div>

            <div className={`flex-1 flex flex-col items-center px-1 sm:px-4 lg:px-6 transition-all duration-500 ${isNext ? 'opacity-100' : 'opacity-40 sm:opacity-50 group-hover:opacity-80'}`}>
                 <div className="flex items-center gap-0.5 sm:gap-1 mb-1 whitespace-nowrap">
                    <Ship className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${isNext ? 'text-accent-500' : 'text-gray-400 dark:text-gray-500'}`} />
                    <span className="text-[7px] sm:text-[9px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                      {isDetailed ? "30 Minuter" : "30m"}
                    </span>
                 </div>
                 <div className="relative w-full flex items-center">
                     <div className={`h-[1px] w-full rounded-full ${isNext ? 'bg-gradient-to-r from-gray-200 via-accent-300 to-gray-200 dark:from-white/10 dark:via-accent-500/50 dark:to-white/10 h-[1.5px] sm:h-[2px]' : 'bg-gray-300 dark:bg-white/10'}`}></div>
                     <div className={`absolute left-0 w-1 sm:w-1.5 h-1 sm:h-1.5 rounded-full ${isNext ? 'bg-brand-900 dark:bg-white' : 'bg-gray-400 dark:bg-gray-500'}`}></div>
                     <div className={`absolute right-0 w-1 sm:w-1.5 h-1 sm:h-1.5 rounded-full ${isNext ? 'bg-brand-900 dark:bg-white' : 'bg-gray-400 dark:bg-gray-500'}`}></div>
                 </div>
            </div>

            <div className="flex flex-col items-end shrink-0">
                 <span className={`font-display font-medium leading-none text-gray-400 dark:text-gray-500 transition-colors group-hover:text-gray-600 dark:group-hover:text-gray-300 whitespace-nowrap ${arrivalSizeClasses}`}>
                    {arrivalTime}
                 </span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default DepartureCard;
