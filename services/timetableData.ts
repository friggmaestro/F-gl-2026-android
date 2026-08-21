
import { TimetableData, ExceptionSchedule } from '../types';

// Base schedules for reference when creating exceptions
const SUNDAY_DEGERBY_LOW = ['06:30','10:45','12:15','15:35','17:35','19:45','21:05','23:25'];
const SUNDAY_SVINO_LOW = ['07:10','11:30','14:50','16:55','18:15','20:25','21:45','00:05'];

const WEEKDAY_DEGERBY_LOW = ['06:30','07:45','09:15','10:45','12:15','14:05','15:35','17:35','19:45','21:05','23:25'];
const WEEKDAY_SVINO_LOW = ['07:10','08:30','10:00','11:30','13:20','14:50','16:55','18:15','20:25','21:45','00:05'];

// High season constants (1/6 - 31/8)
const WEEKDAY_DEGERBY_HIGH = ['06:30','07:45','09:15','10:45','12:15','14:05','15:35','17:35','19:45','21:05','23:25'];
const WEEKDAY_SVINO_HIGH = ['07:10','08:30','10:00','11:30','13:20','14:50','16:55','18:15','20:25','21:45','00:05'];

const SATURDAY_DEGERBY_HIGH = ['06:15','07:45','09:15','10:45','12:15','15:35','17:35','21:05','23:25'];
const SATURDAY_SVINO_HIGH = ['07:10','08:30','10:00','11:30','14:50','16:55','18:15','21:45','00:05'];

const SUNDAY_DEGERBY_HIGH = ['06:30', '10:45', '12:15', '14:05', '15:35', '17:35', '19:45', '21:05', '23:25'];
const SUNDAY_SVINO_HIGH = ['07:10', '11:30', '13:20', '14:50', '16:55', '18:15', '20:25', '21:45', '00:05'];

export const TIMETABLE: TimetableData = {
  'degerby-svino': {
    name: "Från Degerby",
    seasons: {
      low: { 
        1: WEEKDAY_DEGERBY_LOW, 
        2: WEEKDAY_DEGERBY_LOW, 
        3: WEEKDAY_DEGERBY_LOW, 
        4: WEEKDAY_DEGERBY_LOW, 
        5: WEEKDAY_DEGERBY_LOW, 
        6: ['06:15','09:15','10:45','12:15','14:05','15:35','17:35','21:05','23:25'], 
        0: SUNDAY_DEGERBY_LOW 
      },
      high: { 
        1: WEEKDAY_DEGERBY_HIGH, 
        2: WEEKDAY_DEGERBY_HIGH, 
        3: WEEKDAY_DEGERBY_HIGH, 
        4: WEEKDAY_DEGERBY_HIGH, 
        5: WEEKDAY_DEGERBY_HIGH, 
        6: SATURDAY_DEGERBY_HIGH, 
        0: SUNDAY_DEGERBY_HIGH 
      }
    }
  },
  'svino-degerby': {
    name: "Från Svinö",
    seasons: {
      low: { 
        1: WEEKDAY_SVINO_LOW, 
        2: WEEKDAY_SVINO_LOW, 
        3: WEEKDAY_SVINO_LOW, 
        4: WEEKDAY_SVINO_LOW, 
        5: WEEKDAY_SVINO_LOW, 
        6: ['06:55','10:00','11:30','13:20','14:50','16:55','18:15','21:45','00:05'], 
        0: SUNDAY_SVINO_LOW 
      },
      high: { 
        1: WEEKDAY_SVINO_HIGH, 
        2: WEEKDAY_SVINO_HIGH, 
        3: WEEKDAY_SVINO_HIGH, 
        4: WEEKDAY_SVINO_HIGH, 
        5: WEEKDAY_SVINO_HIGH, 
        6: SATURDAY_SVINO_HIGH, 
        0: SUNDAY_SVINO_HIGH 
      }
    }
  }
};

// Helper to filter schedule
const fromTime = (schedule: string[], time: string) => schedule.filter(t => t >= time);
const toTime = (schedule: string[], time: string) => schedule.filter(t => t <= time);

export const EXCEPTIONS: ExceptionSchedule = {
  // Torsdag 1/1 2026: Söndagstrafik start 10:45 från Degerby (inkluderar 00:05)
  '2026-01-01': {
    description: 'Söndagstrafik som inleds kl. 10:45 från Degerby.',
    'degerby-svino': fromTime(SUNDAY_DEGERBY_LOW, '10:45'),
    'svino-degerby': [...fromTime(SUNDAY_SVINO_LOW, '11:30'), '00:05']
  },
  // Tisdag 6/1 2026: Söndagstrafik (Trettondagen)
  '2026-01-06': { description: 'Söndagstrafik.', 'degerby-svino': SUNDAY_DEGERBY_LOW, 'svino-degerby': SUNDAY_SVINO_LOW },
  
  // Fredag 3/4 2026: Söndagstrafik (Långfredag)
  '2026-04-03': { description: 'Söndagstrafik.', 'degerby-svino': SUNDAY_DEGERBY_LOW, 'svino-degerby': SUNDAY_SVINO_LOW },
  
  // Måndag 6/4 2026: Söndagstrafik (Annandag påsk)
  '2026-04-06': { description: 'Söndagstrafik.', 'degerby-svino': SUNDAY_DEGERBY_LOW, 'svino-degerby': SUNDAY_SVINO_LOW },

  // Lördag 20/6 2026: Midsommardagen (Söndagstrafik under högsäsong)
  '2026-06-20': { 
    description: 'Söndagstrafik (Midsommardagen).', 
    'degerby-svino': SUNDAY_DEGERBY_HIGH, 
    'svino-degerby': SUNDAY_SVINO_HIGH 
  },
  
  // Lördag 31/10 2026: Söndagstrafik (Alla helgons dag)
  '2026-10-31': { description: 'Söndagstrafik.', 'degerby-svino': SUNDAY_DEGERBY_LOW, 'svino-degerby': SUNDAY_SVINO_LOW },
  
  // Torsdag 24/12 2026: Julafton special (tar bort 00:05)
  '2026-12-24': {
    description: 'Trafiken avslutas kl. 16:55 från Svinö. Extraturer mot beställning på kvällen.',
    'degerby-svino': [...toTime(WEEKDAY_DEGERBY_LOW, '15:35'), '22:25'],
    'svino-degerby': [...toTime(WEEKDAY_SVINO_LOW, '16:55').filter(t => t !== '00:05'), '23:00']
  },
  
  // Fredag 25/12 2026: Juldagen, start 12:15 D (inkluderar 00:05)
  '2026-12-25': {
    description: 'Söndagstrafik som inleds kl. 12:15 från Degerby.',
    'degerby-svino': fromTime(SUNDAY_DEGERBY_LOW, '12:15'),
    'svino-degerby': [...fromTime(SUNDAY_SVINO_LOW, '14:50'), '00:05']
  },
  
  // Lördag 26/12 2026: Annandag jul, start 10:45 D (inkluderar 00:05)
  '2026-12-26': {
    description: 'Söndagstrafik som inleds kl. 10:45 från Degerby.',
    'degerby-svino': fromTime(SUNDAY_DEGERBY_LOW, '10:45'),
    'svino-degerby': [...fromTime(SUNDAY_SVINO_LOW, '11:30'), '00:05']
  },
  
  // Torsdag 31/12 2026: Nyårsafton, slut 20:25 S (tar bort 00:05)
  '2026-12-31': {
    description: 'Trafiken avslutas med avgång kl. 20:25 från Svinö.',
    'degerby-svino': toTime(WEEKDAY_DEGERBY_LOW, '19:45'),
    'svino-degerby': toTime(WEEKDAY_SVINO_LOW, '20:25').filter(t => t !== '00:05')
  },
  
  // Fredag 1/1 2027: Start 10:45 D (inkluderar 00:05)
  '2027-01-01': {
    description: 'Söndagstrafik som inleds kl. 10:45 från Degerby.',
    'degerby-svino': fromTime(SUNDAY_DEGERBY_LOW, '10:45'),
    'svino-degerby': [...fromTime(SUNDAY_SVINO_LOW, '11:30'), '00:05']
  }
};
