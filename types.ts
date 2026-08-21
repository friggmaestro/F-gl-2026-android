export type SeasonType = 'low' | 'high';

export interface DailySchedule {
  [dayOfWeek: number]: string[];
}

export interface SeasonSchedule {
  low: DailySchedule;
  high: DailySchedule;
}

export interface RouteData {
  name: string;
  seasons: SeasonSchedule;
}

export interface TimetableData {
  [key: string]: RouteData;
}

export interface ExceptionDay {
  description?: string;
  'degerby-svino': string[];
  'svino-degerby': string[];
}

export interface ExceptionSchedule {
  [date: string]: ExceptionDay;
}

export interface Departure {
  time: string;
  arrivalTime: string;
  isNext?: boolean;
  label?: string;
  requiresBooking?: boolean;
}

export interface ColumnData {
  routeKey: string;
  routeName: string;
  departures: Departure[];
  message?: string;
}