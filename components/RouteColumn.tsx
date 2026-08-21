
import React from 'react';
import DepartureCard from './DepartureCard';
import { Departure } from '../types';

interface RouteColumnProps {
  title: string;
  departures: any[];
  emptyMessage?: string;
}

const RouteColumn: React.FC<RouteColumnProps> = ({ title, departures, emptyMessage }) => {
  return (
    <div className="flex flex-col h-full">
      <h3 className="text-sm sm:text-2xl font-display font-bold text-brand-900 dark:text-white mb-4 sm:mb-6 px-1 flex items-center gap-2 sm:gap-3 tracking-tight transition-all-colors duration-500">
        <span className="w-1 h-4 sm:w-1.5 sm:h-6 rounded-full bg-gradient-to-b from-accent-400 to-brand-500 shadow-[0_0_15px_rgba(var(--accent-400),0.3)]"></span>
        <span className="truncate">{title}</span>
      </h3>
      
      <div className="flex-1 space-y-2 sm:space-y-3">
        {departures.length > 0 ? (
          departures.map((dep, idx) => (
            <DepartureCard 
              key={`${dep.time}-${idx}`} 
              time={dep.time} 
              isNext={dep.isNext} 
              isDetailed={dep.isDetailed}
              label={dep.label}
              requiresBooking={dep.requiresBooking}
              bookingMessage={dep.bookingMessage}
              messageType={dep.messageType}
            />
          ))
        ) : (
          <div className="h-32 sm:h-40 flex flex-col gap-2 items-center justify-center rounded-[1.25rem] bg-gray-50/50 dark:bg-white/5 border border-dashed border-gray-200 dark:border-gray-700/50">
            <p className="text-gray-400 dark:text-gray-500 text-[10px] sm:text-sm font-semibold font-display italic opacity-70 text-center px-2">
              {emptyMessage || "Inga turer"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RouteColumn;
