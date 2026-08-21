import { TIMETABLE, EXCEPTIONS } from './timetableData';
import { SeasonType } from '../types';

// Helper to handle times past midnight (e.g. 00:05 becomes 24:05)
export const timeToMinutes = (t: string): number => {
  const [h, m] = t.split(':').map(Number);
  // Treat 00:xx - 03:xx as next day (24h+)
  return h < 4 ? (h + 24) * 60 + m : h * 60 + m;
};

// Returns the date that matches the current schedule logic.
// If it's before 04:00, it belongs to the previous calendar day's schedule.
export const getOperationalDate = (now: Date): Date => {
  const date = new Date(now);
  if (date.getHours() < 4) {
    date.setDate(date.getDate() - 1);
  }
  return date;
};

export const calculateArrivalTime = (time: string): string => {
  if (!time) return '';
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  date.setMinutes(date.getMinutes() + 35);
  return date.toTimeString().slice(0, 5);
};

export const getCurrentSeason = (now: Date): { key: SeasonType; name: string } => {
  const currentYear = now.getFullYear();
  const date = new Date(currentYear, now.getMonth(), now.getDate());
  
  // High season: June 1 (Month 5) to August 31 (Month 7)
  const highStart = new Date(currentYear, 5, 1);
  const highEnd = new Date(currentYear, 7, 31);
  
  if (date >= highStart && date <= highEnd) {
    return { key: 'high', name: 'Sommartidtabell' };
  }
  return { key: 'low', name: 'Lågsäsong' };
};

export const getDeparturesForDate = (routeKey: string, date: Date): string[] => {
  // Create YYYY-MM-DD key using local time to ensure correct lookup
  const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  // Check for specific exceptions/holidays first
  if (EXCEPTIONS[dateKey]) {
    const dayData = EXCEPTIONS[dateKey];
    if (routeKey === 'degerby-svino') return dayData['degerby-svino'];
    if (routeKey === 'svino-degerby') return dayData['svino-degerby'];
  }

  // Fallback to standard weekly schedule
  const routeData = TIMETABLE[routeKey];
  const seasonKey = getCurrentSeason(date).key;
  const dayOfWeek = date.getDay();
  return routeData.seasons[seasonKey]?.[dayOfWeek] || [];
};

export const getUpcomingDepartures = (routeKey: string, now: Date): string[] => {
  const operationalDate = getOperationalDate(now);
  const departures = getDeparturesForDate(routeKey, operationalDate);
  
  // Calculate current time in minutes (normalized to 24h+)
  let currentMinutes = now.getHours() * 60 + now.getMinutes();
  if (now.getHours() < 4) {
      currentMinutes += 24 * 60;
  }

  // Filter departures that are later than current time
  // We use the normalized minutes to ensure 00:05 (24:05) is > 23:50 (1430)
  return departures.filter(time => timeToMinutes(time) > currentMinutes);
};

export const formatDatePretty = (date: Date): string => {
    const dayName = date.toLocaleDateString('sv-SE', { weekday: 'long' });
    const formattedDay = dayName.charAt(0).toUpperCase() + dayName.slice(1);
    return `${formattedDay}, ${date.getDate()} ${date.toLocaleDateString('sv-SE', { month: 'long' })}`;
};