
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getCurrentSeason, getDeparturesForDate, getUpcomingDepartures, formatDatePretty, getOperationalDate, timeToMinutes } from './services/timeUtils';
import { TIMETABLE, EXCEPTIONS } from './services/timetableData';
import RouteColumn from './components/RouteColumn';
import InstallModal from './components/InstallModal';
import { Calendar, Anchor, ChevronLeft, ChevronRight, WifiOff, Share2, X, MapPin, AlertTriangle, Droplets, Info, RotateCcw, Smartphone, Clock, LayoutGrid, Sparkles, Snowflake, Link as LinkIcon, QrCode, Sun, Wind, Copy, Check, ExternalLink, Phone, Download, CheckCircle2 } from 'lucide-react';
import { SeasonType } from './types';

// Registrera Service Worker för PWA-funktionalitet (ej i standalone Android-appen)
if ('serviceWorker' in navigator && window.location.protocol.startsWith('http') && window.location.hostname !== 'appassets.androidplatform.net') {
  window.addEventListener('load', () => {
    // Vi använder en explicit relativ sökväg './sw.js' för att tvinga webbläsaren att stanna inom aktuell origin
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('Service Worker registrerad:', reg.scope))
      .catch(err => console.error('SW-registrering misslyckades:', err));
  });
}

type Tab = 'next' | 'today' | 'week';

interface WeekTimeSlotProps {
  time: string;
  bookingMessage: string | null;
  messageType: 'booking' | 'fuel';
  index: number;
  totalItems: number;
  cols: number;
}

const WeekTimeSlot: React.FC<WeekTimeSlotProps> = ({ time, bookingMessage, messageType, index, totalItems, cols }) => {
    const [showTooltip, setShowTooltip] = useState(false);
    
    const requiresBooking = !!bookingMessage;
    const isFuel = messageType === 'fuel';

    const baseClasses = "relative h-11 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-300 select-none group border cursor-default";
    const bookingClasses = "bg-[#fff8f0] dark:bg-[#2c2215] border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-400 cursor-help shadow-[0_0_15px_rgba(245,158,11,0.25)] dark:shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.5)] hover:border-amber-300 dark:hover:border-amber-400 hover:-translate-y-0.5";
    const fuelClasses = "bg-[#fff0f3] dark:bg-[#2d1820] border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-400 cursor-help shadow-[0_0_15px_rgba(244,63,94,0.25)] dark:shadow-[0_0_20px_rgba(244,63,94,0.2)] hover:shadow-[0_0_25px_rgba(244,63,94,0.5)] hover:border-rose-300 dark:hover:border-rose-400 hover:-translate-y-0.5";
    const normalClasses = "bg-white dark:bg-[#2a2435] border-gray-100 dark:border-white/5 text-gray-600 dark:text-gray-300 shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-[0_0_12px_rgba(124,58,237,0.08)] hover:bg-white dark:hover:bg-[#322b3f] hover:border-brand-200 dark:hover:border-brand-500/40 hover:shadow-[0_0_20px_rgba(124,58,237,0.25)] hover:-translate-y-0.5 hover:text-brand-900 dark:hover:text-white";

    let activeClass = normalClasses;
    if (requiresBooking) {
        activeClass = isFuel ? fuelClasses : bookingClasses;
    }

    const Icon = isFuel ? Droplets : AlertTriangle;

    const row = Math.floor(index / cols);
    const totalRows = Math.ceil(totalItems / cols);
    const colIndex = index % cols;
    const isNearBottom = row >= totalRows - 2;

    let tooltipClasses = "absolute z-[100] w-56 p-3.5 rounded-xl shadow-[0_0_40px_-5px_rgba(0,0,0,0.6)] bg-[#1a1625] text-white border border-white/10 animate-fade-in cursor-default pointer-events-none sm:pointer-events-auto backdrop-blur-xl ring-1 ring-white/10";
    if (isNearBottom) tooltipClasses += " bottom-full mb-2 origin-bottom";
    else tooltipClasses += " top-full mt-2 origin-top";

    if (cols === 5 && colIndex === 2) tooltipClasses += " left-1/2 -translate-x-1/2";
    else if (colIndex < cols / 2) tooltipClasses += " left-0";
    else tooltipClasses += " right-0";

    return (
        <div 
            className={`${baseClasses} ${activeClass} ${showTooltip ? 'z-50 scale-[1.02]' : 'z-0'}`}
            onClick={(e) => {
                if (requiresBooking) {
                    e.stopPropagation();
                    setShowTooltip(!showTooltip);
                }
            }}
            onMouseEnter={() => requiresBooking && setShowTooltip(true)}
            onMouseLeave={() => requiresBooking && setShowTooltip(false)}
        >
            <div className="flex items-center gap-1.5 px-1 relative z-10">
                <span className="font-manrope tracking-tight leading-none pt-[1px]">{time}</span>
                {requiresBooking && (
                     <div className={`relative ${isFuel ? 'text-rose-500/90 dark:text-rose-400' : 'text-amber-500/90 dark:text-amber-400'}`}>
                         <div className={`absolute inset-0 blur-[8px] rounded-full opacity-40 group-hover:opacity-80 transition-opacity duration-300 ${isFuel ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
                         <Icon className="w-3.5 h-3.5 relative z-10" strokeWidth={2.5} />
                     </div>
                )}
            </div>
            {requiresBooking && showTooltip && (
                <div className={tooltipClasses} onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-3">
                        <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ring-1 ring-inset ${isFuel ? 'bg-rose-500/20 ring-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.4)]' : 'bg-amber-500/20 ring-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.4)]'}`}>
                            <Icon className={`w-4 h-4 ${isFuel ? 'text-rose-400' : 'text-amber-400'}`} />
                        </div>
                        <div>
                            <p className="font-display font-bold text-xs uppercase tracking-wider text-gray-400 mb-0.5">{isFuel ? "Bränsletur" : "Bokas"}</p>
                            <p className="text-xs text-gray-200 leading-relaxed text-left">{bookingMessage}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

function App() {
  const [now, setNow] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(getOperationalDate(new Date()));
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'today' || tabParam === 'week' || tabParam === 'next') {
      return tabParam;
    }
    return 'next';
  });
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showShare, setShowShare] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [cols, setCols] = useState(4);
  const [copied, setCopied] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  
  const [overviewSeason, setOverviewSeason] = useState<SeasonType>(() => getCurrentSeason(new Date()).key);
  const dateInputRef = useRef<HTMLInputElement>(null);

  // Determine which season should be visual based on tab
  const visualSeasonKey = useMemo(() => {
    if (activeTab === 'week') return overviewSeason;
    if (activeTab === 'today') return getCurrentSeason(selectedDate).key;
    return getCurrentSeason(now).key;
  }, [activeTab, overviewSeason, selectedDate, now]);

  useEffect(() => {
    if (visualSeasonKey === 'high') {
      document.body.classList.add('theme-high');
    } else {
      document.body.classList.remove('theme-high');
    }
  }, [visualSeasonKey]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const updateCols = () => setCols(window.matchMedia('(min-width: 640px)').matches ? 5 : 4);
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  useEffect(() => {
    const checkInstalled = () => {
      const isStandalone = 
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true ||
        document.referrer.includes('android-app://') ||
        window.location.hostname === 'appassets.androidplatform.net' ||
        new URLSearchParams(window.location.search).get('app') === 'true';
      setIsInstalled(isStandalone);
    };
    checkInstalled();
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addEventListener('change', checkInstalled);
    return () => mediaQuery.removeEventListener('change', checkInstalled);
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsInstalled(true);
      }
    } else {
      setShowInstall(true);
    }
  };

  const handleShareClick = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const shareData = {
      title: 'Föglölinjen 2027',
      text: 'Tidtabell för färjetrafiken mellan Svinö och Degerby (M/s Skarven). Ladda ner och öppna appen här:',
      url: shareUrl || (typeof window !== 'undefined' ? window.location.href : ''),
    };

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        if (!navigator.canShare || navigator.canShare(shareData)) {
          await navigator.share(shareData);
          return;
        }
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    setShowShare(true);
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const timeString = now.toTimeString().slice(0, 5);
  const dateString = formatDatePretty(now);

  const getDepartureStatus = (time: string, dayOfWeek: number, seasonKey: SeasonType, date?: Date) => {
      let isSundaySchedule = dayOfWeek === 0;
      if (date) {
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        const exception = EXCEPTIONS[dateKey];
        if (exception?.description?.toLowerCase().includes('söndagstrafik')) {
          isSundaySchedule = true;
        }
      }

      // B) Bränsletur: endast Vinterturlista (low) på torsdagar kl. 08:20 (Svinö) / 17:30 (Degerby)
      if (seasonKey === 'low' && !isSundaySchedule && dayOfWeek === 4 && (time === '08:20' || time === '17:30')) {
          return {
              type: 'fuel' as const,
              message: "Bränsletur, Torsdagar (bokas senast mån kl. 12:00 hos Ålandstrafiken). Begränsad kapacitet (max 20 passagerare)."
          };
      }

      // Julafton 24/12 specialturer
      if (time === '22:25' || time === '23:00') {
          return { type: 'booking' as const, message: "Beställningstur. Bokas senast 23/12 kl. 21:30." };
      }

      // 1) Beställningstur senast kl. 21:30 samma dag (gäller endast Vinterturlista, ej fredagar kl. 00:05 från Svinö)
      if (seasonKey === 'low') {
          if (time === '23:30') {
              return { type: 'booking' as const, message: "Beställningstur. Bokas senast kl. 21:30 samma dag." };
          }
          if (time === '00:05') {
              if (!isSundaySchedule && dayOfWeek === 5) {
                  return null;
              }
              return { type: 'booking' as const, message: "Beställningstur. Bokas senast kl. 21:30 samma dag (gäller ej fredagar kl. 00:05 från Svinö)." };
          }
      }

      // 2) Beställningstur dagen före senast kl. 21:30
      if (isSundaySchedule && (time === '06:00' || time === '06:30' || time === '07:10')) {
          return { type: 'booking' as const, message: "Beställningstur. Bokas dagen före senast kl. 21:30." };
      }

      if (!isSundaySchedule && dayOfWeek === 6 && (time === '06:00' || time === '06:15' || time === '06:50' || (seasonKey === 'high' && time === '07:45'))) {
          return { type: 'booking' as const, message: "Beställningstur. Bokas dagen före senast kl. 21:30." };
      }

      return null;
  };

  const renderNext = () => {
    const findNext = (routeKey: string) => {
      const todayDeps = getUpcomingDepartures(routeKey, now);
      const operationalDate = getOperationalDate(now);
      if (todayDeps.length > 0) return { time: todayDeps[0], date: operationalDate, label: undefined };
      const tomorrow = new Date(operationalDate);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowDeps = getDeparturesForDate(routeKey, tomorrow);
      if (tomorrowDeps.length > 0) return { time: tomorrowDeps[0], date: tomorrow, label: 'Imorgon' };
      return null;
    };

    const nextDegerby = findNext('degerby-svino');
    const nextSvino = findNext('svino-degerby');

    const createDepartureDataWithMsg = (data: { time: string, date: Date, label?: string } | null): any[] => {
        if (!data) return [];
        const depSeason = getCurrentSeason(data.date);
        const status = getDepartureStatus(data.time, data.date.getDay(), depSeason.key, data.date);
        return [{
          time: data.time,
          arrivalTime: '',
          isNext: true,
          isDetailed: true,
          label: data.label,
          requiresBooking: !!status,
          bookingMessage: status?.message,
          messageType: status?.type || 'booking'
        }];
    };

    const routes = [
        { key: 'degerby-svino', data: nextDegerby },
        { key: 'svino-degerby', data: nextSvino }
    ];

    routes.sort((a, b) => {
        if (!a.data && !b.data) return 0;
        if (!a.data) return 1;
        if (!b.data) return -1;
        if (a.data.date.getTime() !== b.data.date.getTime()) return a.data.date.getTime() - b.data.date.getTime();
        return timeToMinutes(a.data.time) - timeToMinutes(b.data.time);
    });

    return (
      <div className="animate-fade-in pb-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-8 md:gap-12">
            {routes.map(route => (
                <RouteColumn 
                    key={route.key}
                    title={TIMETABLE[route.key].name} 
                    departures={createDepartureDataWithMsg(route.data)} 
                    emptyMessage="Inga avgångar"
                />
            ))}
        </div>
      </div>
    );
  };

  const renderDayView = () => {
    const opDate = getOperationalDate(now);
    const isToday = selectedDate.toDateString() === opDate.toDateString();
    const dateKey = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
    const exception = EXCEPTIONS[dateKey];
    const daySeason = getCurrentSeason(selectedDate);

    const handlePrevDay = () => { const d = new Date(selectedDate); d.setDate(d.getDate() - 1); setSelectedDate(d); };
    const handleNextDay = () => { const d = new Date(selectedDate); d.setDate(d.getDate() + 1); setSelectedDate(d); };
    const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) => { const val = e.target.value; if (val) { const [y, m, d] = val.split('-').map(Number); setSelectedDate(new Date(y, m - 1, d)); }};
    const resetToToday = () => setSelectedDate(getOperationalDate(new Date()));

    const getRouteData = (key: string): any[] => {
      const allDeps = getDeparturesForDate(key, selectedDate);
      let nextTime: string | undefined;
      if (isToday) {
        const upcoming = getUpcomingDepartures(key, now);
        nextTime = upcoming[0];
      }
      return allDeps.map(time => {
        const status = getDepartureStatus(time, selectedDate.getDay(), daySeason.key, selectedDate);
        return {
            time,
            arrivalTime: '',
            isNext: time === nextTime,
            requiresBooking: !!status,
            bookingMessage: status?.message,
            messageType: status?.type || 'booking'
        };
      });
    };

    const dateInputValue = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
    const weekdayName = selectedDate.toLocaleDateString('sv-SE', { weekday: 'long' });
    const dayMonth = selectedDate.toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' });

    return (
      <div className="pb-8">
        <div className="relative mb-8 z-10">
            <div className="flex items-center justify-between p-2 mx-auto max-w-sm bg-white dark:bg-[#231e2e] rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.06)] ring-1 ring-black/5 dark:ring-white/10">
                <button onClick={handlePrevDay} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-accent-100 dark:hover:bg-accent-500/20 transition-all active:scale-90"><ChevronLeft className="w-5 h-5" /></button>
                <div
                    className="flex-1 relative flex flex-col items-center justify-center px-4 group cursor-pointer"
                    onClick={() => {
                        try {
                            dateInputRef.current?.showPicker?.();
                        } catch {
                            dateInputRef.current?.focus();
                        }
                    }}
                >
                    <input
                        ref={dateInputRef}
                        type="date"
                        value={dateInputValue}
                        onChange={handleDateInput}
                        onClick={(e) => {
                            e.stopPropagation();
                            try {
                                e.currentTarget.showPicker?.();
                            } catch {
                                // Fallback to native input behavior
                            }
                        }}
                        className="absolute inset-0 w-full h-full opacity-0 custom-picker cursor-pointer z-20"
                    />
                    <div className="pointer-events-none flex flex-col items-center">
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-accent-600 dark:text-accent-400 mb-0.5 transition-all-colors duration-500">{isToday ? 'Idag' : weekdayName}</span>
                        <div className="flex items-center gap-2 text-brand-900 dark:text-white group-hover:text-accent-600 dark:group-hover:text-accent-300 transition-colors">
                            <span className="text-lg font-display font-bold tracking-tight">{dayMonth}</span>
                            <Calendar className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" />
                        </div>
                    </div>
                </div>
                <button onClick={handleNextDay} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-accent-100 dark:hover:bg-accent-500/20 transition-all active:scale-90"><ChevronRight className="w-5 h-5" /></button>
            </div>
            <div className={`absolute top-full left-0 right-0 flex justify-center mt-3 transition-all duration-300 transform ${!isToday ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}`}>
                <button onClick={resetToToday} className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300 text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm border border-accent-200 dark:border-accent-500/30 backdrop-blur-sm transition-all-colors duration-500"><RotateCcw className="w-3 h-3" />Tillbaka till idag</button>
            </div>
        </div>
        {exception && (
          <div className="bg-brand-50/80 dark:bg-brand-900/40 text-brand-900 dark:text-brand-100 p-5 rounded-[1.5rem] mb-8 border border-brand-100 dark:border-brand-800 flex gap-4 items-start shadow-sm animate-fade-in transition-all-colors duration-500">
             <div className="bg-brand-100 dark:bg-brand-800 p-2 rounded-full shrink-0"><Info className="w-5 h-5 text-brand-700 dark:text-brand-300" /></div>
            <div>
              <p className="font-bold text-brand-900 dark:text-brand-100 text-sm uppercase tracking-wide mb-1">Avvikande trafik</p>
              <p className="text-base leading-relaxed text-brand-800 dark:text-brand-200">{exception.description || "Avvikande tidtabell gäller."}</p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 sm:gap-8 md:gap-12 animate-fade-in">
          <RouteColumn title={TIMETABLE['degerby-svino'].name} departures={getRouteData('degerby-svino')} />
          <RouteColumn title={TIMETABLE['svino-degerby'].name} departures={getRouteData('svino-degerby')} />
        </div>
      </div>
    );
  };

  const renderWeek = () => {
    const weekStructure = [
      { title: 'Vardagar', subtitle: 'Mån - Fre', dayOfWeek: 1 }, 
      { title: 'Lördag', subtitle: '', dayOfWeek: 6 }, 
      { title: 'Söndag', subtitle: '', dayOfWeek: 0 }
    ];

    return (
      <div className="space-y-8 pb-4 animate-fade-in">
        <div className="flex justify-center mb-6">
            <div className="bg-gray-100 dark:bg-white/5 p-1.5 rounded-full flex items-center gap-1 shadow-inner border border-gray-200 dark:border-white/5 transition-all-colors duration-500">
                {[
                  { id: 'low', label: 'Lågsäsong', icon: Wind },
                  { id: 'high', label: 'Högsäsong', icon: Sun }
                ].map((s) => {
                    const isActive = overviewSeason === s.id;
                    const SIcon = s.icon;
                    return (
                        <button
                            key={s.id}
                            onClick={() => setOverviewSeason(s.id as SeasonType)}
                            className={`flex items-center gap-2 px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.15em] transition-all duration-500 ${isActive ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow-lg' : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                        >
                            <SIcon className={`w-3 h-3 ${isActive ? 'animate-pulse' : ''}`} />
                            {s.label}
                        </button>
                    );
                })}
            </div>
        </div>

        {weekStructure.map((group, i) => {
           const degerbyDeps = TIMETABLE['degerby-svino'].seasons[overviewSeason][group.dayOfWeek] || [];
           const svinoDeps = TIMETABLE['svino-degerby'].seasons[overviewSeason][group.dayOfWeek] || [];
           return (
             <div key={`${overviewSeason}-${group.title}`} className="bg-white dark:bg-[#231e2e] rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 dark:border-white/5 relative group/card transition-all-colors duration-500" style={{ zIndex: weekStructure.length - i }}>
               <div className="px-6 py-4 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-gray-50/50 dark:bg-white/[0.02] rounded-t-[2rem]">
                 <div className="flex items-center gap-3"><span className="w-1.5 h-6 bg-accent-400 dark:bg-accent-500 rounded-full shadow-[0_0_10px_rgba(var(--accent-400),0.4)] transition-all-colors duration-500"></span><h3 className="text-xl font-display font-bold text-brand-900 dark:text-white tracking-tight">{group.title}</h3></div>
                 {group.subtitle && <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest border border-gray-200 dark:border-white/10 px-2 py-1 rounded-full bg-white dark:bg-white/5">{group.subtitle}</span>}
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-100 dark:divide-white/5">
                 <div className="p-6 relative">
                    <div className="flex items-center gap-2 mb-5 opacity-80"><div className="w-8 h-8 rounded-full bg-accent-50 dark:bg-accent-500/10 flex items-center justify-center text-accent-600 dark:text-accent-300 transition-all-colors duration-500"><MapPin className="w-4 h-4" /></div><h4 className="font-bold text-xs uppercase tracking-widest text-gray-500 dark:text-gray-400">Från Degerby</h4></div>
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">{degerbyDeps.map((t, idx) => {
                        let checkDay = group.dayOfWeek;
                        if (group.title === 'Vardagar' && (t === '08:20' || t === '17:30')) checkDay = 4;
                        const status = getDepartureStatus(t, checkDay, overviewSeason);
                        return <WeekTimeSlot key={t} time={t} bookingMessage={status?.message || null} messageType={status?.type || 'booking'} index={idx} totalItems={degerbyDeps.length} cols={cols} />;
                    })}</div>
                 </div>
                 <div className="p-6 relative">
                    <div className="flex items-center gap-2 mb-5 opacity-80"><div className="w-8 h-8 rounded-full bg-accent-50 dark:bg-accent-500/10 flex items-center justify-center text-accent-600 dark:text-accent-300 transition-all-colors duration-500"><Anchor className="w-4 h-4" /></div><h4 className="font-bold text-xs uppercase tracking-widest text-gray-500 dark:text-gray-400">Från Svinö</h4></div>
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">{svinoDeps.map((t, idx) => {
                         let checkDay = group.dayOfWeek;
                         if (group.title === 'Vardagar' && (t === '08:20' || t === '17:30')) checkDay = 4;
                         const status = getDepartureStatus(t, checkDay, overviewSeason);
                         return <WeekTimeSlot key={t} time={t} bookingMessage={status?.message || null} messageType={status?.type || 'booking'} index={idx} totalItems={svinoDeps.length} cols={cols} />;
                    })}</div>
                 </div>
               </div>
             </div>
           )
        })}
      </div>
    );
  };

  const isHighSeason = visualSeasonKey === 'high';

  return (
    <div className="min-h-screen flex flex-col items-center p-3 sm:p-6 transition-colors duration-500 font-sans relative overflow-x-hidden">
      {/* MODALER */}
      {showShare && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setShowShare(false)}>
            <div className="w-full max-w-sm bg-white dark:bg-[#1e1a26] rounded-3xl shadow-2xl overflow-hidden animate-slide-up" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
                    <h3 className="text-lg font-bold font-display dark:text-white">Dela appen</h3>
                    <button onClick={() => setShowShare(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full transition-colors"><X className="w-5 h-5 text-gray-400" /></button>
                </div>
                <div className="p-6 flex flex-col items-center gap-6">
                    <div className="p-4 bg-white rounded-2xl shadow-inner border border-gray-100">
                        <img 
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.origin)}&color=26163f`} 
                            alt="QR Code för nedladdning av Föglölinjen" 
                            className="w-40 h-40 sm:w-48 sm:h-48"
                        />
                    </div>
                    <div className="w-full space-y-4">
                        <p className="text-center text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed px-2">
                          Skanna QR-koden eller dela länken så att andra kan öppna och ladda ner tidtabellen direkt i mobilen.
                        </p>
                        <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5">
                            <span className="flex-1 text-xs text-gray-500 dark:text-gray-400 truncate font-mono">{window.location.origin}</span>
                            <button onClick={copyUrl} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${copied ? 'bg-green-500 text-white' : 'bg-brand-500 text-white hover:bg-brand-600'}`}>
                                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                {copied ? 'Kopierat' : 'Kopiera länk'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}

      <InstallModal
        isOpen={showInstall}
        onClose={() => setShowInstall(false)}
        deferredPrompt={deferredPrompt}
        onInstallPrompt={handleInstallClick}
      />

      <main className="w-full max-w-4xl bg-white dark:bg-[#1e1a26] rounded-[2.5rem] shadow-2xl overflow-hidden ring-1 ring-black/5 dark:ring-white/5 relative mb-6 transition-all-colors duration-500">
        <div className="relative bg-[#0f0a14] text-white p-8 sm:p-12 flex flex-col items-center overflow-hidden">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-[#2d1b4e] via-[#130b1f] to-[#0a0510]"></div>
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-lg h-64 bg-accent-500/10 blur-[120px] rounded-full pointer-events-none mix-blend-screen opacity-50 transition-all-colors duration-500"></div>
             <div className="relative z-10 flex flex-col items-center w-full max-w-lg">
                <div className="flex flex-col items-center mb-10">
                    <h1 className="text-xl sm:text-2xl font-display font-black tracking-[0.25em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 drop-shadow-sm mb-4">Föglölinjen</h1>
                    <div className="flex items-center justify-center mb-4">
                        <div className="flex items-center gap-2 px-5 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm transition-all-colors duration-500">
                            {isHighSeason ? (
                              <Sun className="w-3.5 h-3.5 text-accent-400 animate-[spin_10s_linear_infinite] transition-all-colors duration-500" />
                            ) : (
                              <Snowflake className="w-3.5 h-3.5 text-accent-300 opacity-80 animate-pulse transition-all-colors duration-500" />
                            )}
                            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-accent-100/90 font-display transition-all-colors duration-500">
                                {isHighSeason ? 'HÖGSÄSONG' : 'LÅGSÄSONG'}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col items-center relative z-10 w-full mt-2 mb-6">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-sm h-32 bg-brand-500/10 blur-[60px] rounded-full pointer-events-none mix-blend-screen"></div>
                    <div className="relative flex flex-col items-center">
                        <h2 className="text-[6rem] sm:text-[8rem] leading-[0.85] font-display font-bold tracking-tighter tabular-nums text-white drop-shadow-[0_4px_25px_rgba(255,255,255,0.2)] transition-all-colors duration-500">{timeString}</h2>
                        <div className="mt-6 flex flex-col items-center gap-1.5">
                            <span className="text-brand-100 text-sm font-bold uppercase tracking-[0.3em] font-sans drop-shadow-sm transition-all-colors duration-500">{dateString.split(',')[0]}</span>
                            <div className="flex items-center gap-3 text-white/60 text-[10px] font-bold tracking-widest uppercase">
                                <div className="w-6 h-[1px] bg-white/20"></div><span>{dateString.split(',')[1]}</span><div className="w-6 h-[1px] bg-white/20"></div>
                            </div>
                        </div>
                    </div>
                </div>
             </div>
        </div>

        <div className="sticky top-6 z-30 px-4 flex justify-center mb-6 pointer-events-auto transition-all-colors duration-500">
            <nav className="flex items-center p-1.5 bg-white/90 dark:bg-[#1a1625]/90 backdrop-blur-xl rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/20 ring-1 ring-black/5 dark:ring-white/5 max-w-md w-full relative isolate transition-all-colors duration-500">
                {[{ id: 'next', label: 'Nästa', icon: Sparkles }, { id: 'today', label: 'Idag', icon: Clock }, { id: 'week', label: 'Översikt', icon: LayoutGrid }].map((tab) => {
                    const isActive = activeTab === tab.id;
                    const TabIcon = tab.icon;
                    return (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id as Tab)} className={`flex-1 relative flex items-center justify-center gap-2 px-3 py-3 rounded-full transition-all duration-500 ${isActive ? 'text-white shadow-[0_4px_15px_rgba(var(--accent-500),0.4)]' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900'}`}>
                            {isActive && <div className="absolute inset-0 bg-gradient-to-r from-brand-600 to-accent-600 rounded-full -z-10 animate-fade-in transition-all-colors duration-500"></div>}
                            <TabIcon className={`w-3.5 h-3.5 ${isActive ? 'animate-pulse' : ''}`} />
                            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest">{tab.label}</span>
                        </button>
                    );
                })}
            </nav>
        </div>

        <div className="p-2 sm:p-8 bg-white dark:bg-[#1e1a26] min-h-[500px] transition-all-colors duration-500">
          {activeTab === 'next' && renderNext()}
          {activeTab === 'today' && renderDayView()}
          {activeTab === 'week' && renderWeek()}
        </div>

        {isOffline && window.location.hostname !== 'appassets.androidplatform.net' && (
            <div className="absolute bottom-0 left-0 right-0 bg-brand-900/95 text-white py-3 px-4 text-center text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 backdrop-blur-md animate-slide-up border-t border-white/10">
                <WifiOff className="w-3.5 h-3.5" />Offline-läge
            </div>
        )}
      </main>

      <footer className="text-center px-4 pb-8 space-y-6 w-full max-w-4xl transition-all-colors duration-500">
         <div className="flex flex-wrap justify-center gap-4">
             {!isInstalled && (
               <button onClick={handleInstallClick} className="flex items-center gap-3 px-6 py-3 rounded-full bg-[#f8f7fb] dark:bg-[#231e2e] text-brand-900 dark:text-white text-sm font-bold shadow-[0_4px_20px_-4px_rgba(124,58,237,0.08)] hover:-translate-y-0.5 transition-all duration-300 border border-brand-100/50 dark:border-white/10 group">
                  <div className="bg-brand-100/50 dark:bg-brand-500/20 p-2 rounded-full group-hover:bg-brand-100 dark:group-hover:bg-brand-500/30 transition-colors"><Smartphone className="w-4 h-4 text-brand-600 dark:text-brand-300" /></div>
                  Installera appen
               </button>
             )}
             <button onClick={handleShareClick} className="flex items-center gap-3 px-6 py-3 rounded-full bg-[#f8f7fb] dark:bg-[#231e2e] text-brand-900 dark:text-white text-sm font-bold shadow-[0_4px_20px_-4px_rgba(124,58,237,0.08)] hover:-translate-y-0.5 transition-all duration-300 border border-brand-100/50 dark:border-white/10 group">
                 <div className="bg-brand-100/50 dark:bg-brand-500/20 p-2 rounded-full group-hover:bg-brand-100 dark:group-hover:bg-brand-500/30 transition-colors"><Share2 className="w-4 h-4 text-brand-600 dark:text-brand-300" /></div>
                 Dela appen
             </button>
         </div>
         <div className="pt-4 flex flex-col items-center gap-2">
            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest transition-all-colors duration-500">M/s Skarven</p>
            <div className="flex gap-4">
                <a href="tel:+358401733600" className="text-xs text-brand-500 dark:text-brand-400 hover:underline flex items-center gap-1 font-bold transition-all-colors duration-500"><Phone className="w-3 h-3" /> +358 40 1733600</a>
            </div>
         </div>
      </footer>
    </div>
  );
}

export default App;
