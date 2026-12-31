import { TimetableData, ExceptionSchedule } from '../types';

// Vinterturlista 2027 (1/1–31/5 och 1/9–31/12 2027)
const WEEKDAY_DEGERBY_LOW = ['06:30','07:45','08:55','10:10','12:00','13:55','15:05','16:15','17:30','19:55','21:05','23:30'];
const WEEKDAY_SVINO_LOW = ['07:10','08:20','09:30','10:45','13:15','14:30','15:40','16:55','18:05','20:30','21:40','00:05'];

const SATURDAY_DEGERBY_LOW = ['06:15','08:55','10:10','12:00','15:05','16:15','17:30','21:05','23:30'];
const SATURDAY_SVINO_LOW = ['06:50','09:30','10:45','13:15','15:40','16:55','19:05','21:40','00:05'];

const SUNDAY_DEGERBY_LOW = ['06:30','10:10','12:00','15:05','16:15','18:30','21:05','23:30'];
const SUNDAY_SVINO_LOW = ['07:10','10:45','13:15','15:40','16:55','19:05','21:40','00:05'];

// Sommarturlista 2027 (1/6–31/8 2027)
const WEEKDAY_DEGERBY_HIGH = ['06:30','07:45','08:55','10:10','12:00','13:55','15:05','16:15','17:30','19:55','21:05','23:30'];
const WEEKDAY_SVINO_HIGH = ['07:10','08:20','09:30','10:45','13:15','14:30','15:40','16:55','18:05','20:30','21:40','00:05'];

const SATURDAY_DEGERBY_HIGH = ['06:15','07:45','08:55','10:10','12:00','15:05','16:15','17:30','21:05','23:30'];
const SATURDAY_SVINO_HIGH = ['06:50','08:20','09:30','10:45','13:15','15:40','16:55','19:05','21:40','00:05'];

const SUNDAY_DEGERBY_HIGH = ['06:30','10:10','12:00','13:55','15:05','16:15','18:30','19:55','21:05','23:30'];
const SUNDAY_SVINO_HIGH = ['07:10','10:45','13:15','14:30','15:40','16:55','19:05','20:30','21:40','00:05'];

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
        6: SATURDAY_DEGERBY_LOW,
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
        6: SATURDAY_SVINO_LOW,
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

// Helpers to filter/transform schedules
const fromTime = (schedule: string[], time: string) => schedule.filter(t => t >= time);
const toTime = (schedule: string[], time: string) => schedule.filter(t => t <= time);

// Sommarveckan 3/7–11/7: ersätt kvällsturer efter kl. 22:15
const withSummerLateDegerby = (schedule: string[]) => [
  ...schedule.filter(t => t !== '23:30'),
  '22:55',
  '00:15'
];
const withSummerLateSvino = (schedule: string[]) => [
  ...schedule.filter(t => t !== '00:05'),
  '23:35',
  '00:55'
];

// Sommarveckan 4/7–12/7: morgontur 06:30 (lördag 06:15) från Degerby ändras till 06:00
const withEarlyMorningDegerby = (schedule: string[]) =>
  schedule.map((t, idx) => (idx === 0 && (t === '06:30' || t === '06:15') ? '06:00' : t));

const SUMMER_WEEK_WEEKDAY_DESC =
  'Avg. från Degerby kl. 06:30 ändras till kl. 06:00. Turlista efter kl. 22:15: Avg. från Degerby kl. 22:55 och 00:15, från Svinö kl. 23:35 och 00:55.';
const SUMMER_WEEK_WEEKDAY_DEGERBY = withSummerLateDegerby(withEarlyMorningDegerby(WEEKDAY_DEGERBY_HIGH));
const SUMMER_WEEK_WEEKDAY_SVINO = withSummerLateSvino(WEEKDAY_SVINO_HIGH);

export const EXCEPTIONS: ExceptionSchedule = {
  // 1. Fredag 1/1 2027 (Nyårsdagen): Trafiken inleds kl. 10:10 från Degerby därefter söndagstrafik
  '2027-01-01': {
    description: 'Trafiken inleds kl. 10:10 från Degerby därefter söndagstrafik.',
    'degerby-svino': fromTime(SUNDAY_DEGERBY_LOW, '10:10'),
    'svino-degerby': [...fromTime(SUNDAY_SVINO_LOW, '10:45'), '00:05']
  },

  // 2. Onsdag 6/1 2027 (Trettondagen): Söndagstrafik
  '2027-01-06': {
    description: 'Söndagstrafik.',
    'degerby-svino': SUNDAY_DEGERBY_LOW,
    'svino-degerby': SUNDAY_SVINO_LOW
  },

  // 3. Fredag 26/3 2027 (Långfredag): Söndagstrafik
  '2027-03-26': {
    description: 'Söndagstrafik.',
    'degerby-svino': SUNDAY_DEGERBY_LOW,
    'svino-degerby': SUNDAY_SVINO_LOW
  },

  // 4. Måndag 29/3 2027 (Annandag påsk): Söndagstrafik
  '2027-03-29': {
    description: 'Söndagstrafik.',
    'degerby-svino': SUNDAY_DEGERBY_LOW,
    'svino-degerby': SUNDAY_SVINO_LOW
  },

  // 5. Lördag 26/6 2027 (Midsommardagen): Söndagstrafik (Sommarturlista)
  '2027-06-26': {
    description: 'Söndagstrafik.',
    'degerby-svino': SUNDAY_DEGERBY_HIGH,
    'svino-degerby': SUNDAY_SVINO_HIGH
  },

  // 6–8. Sommarveckan 3/7–12/7 2027 (strikt efter datum)
  // 3/7 (Lördag): Turlista efter kl. 22:15
  '2027-07-03': {
    description: 'Turlista efter kl. 22:15: Avg. från Degerby kl. 22:55 och 00:15, från Svinö kl. 23:35 och 00:55.',
    'degerby-svino': withSummerLateDegerby(SATURDAY_DEGERBY_HIGH),
    'svino-degerby': withSummerLateSvino(SATURDAY_SVINO_HIGH)
  },
  // 4/7 (Söndag): 06:30 -> 06:00 + turlista efter kl. 22:15
  '2027-07-04': {
    description: 'Avg. från Degerby kl. 06:30 ändras till kl. 06:00. Turlista efter kl. 22:15: Avg. från Degerby kl. 22:55 och 00:15, från Svinö kl. 23:35 och 00:55.',
    'degerby-svino': withSummerLateDegerby(withEarlyMorningDegerby(SUNDAY_DEGERBY_HIGH)),
    'svino-degerby': withSummerLateSvino(SUNDAY_SVINO_HIGH)
  },
  // 5/7–9/7 (Mån–Fre): 06:30 -> 06:00 + turlista efter kl. 22:15
  '2027-07-05': {
    description: SUMMER_WEEK_WEEKDAY_DESC,
    'degerby-svino': SUMMER_WEEK_WEEKDAY_DEGERBY,
    'svino-degerby': SUMMER_WEEK_WEEKDAY_SVINO
  },
  '2027-07-06': {
    description: SUMMER_WEEK_WEEKDAY_DESC,
    'degerby-svino': SUMMER_WEEK_WEEKDAY_DEGERBY,
    'svino-degerby': SUMMER_WEEK_WEEKDAY_SVINO
  },
  '2027-07-07': {
    description: SUMMER_WEEK_WEEKDAY_DESC,
    'degerby-svino': SUMMER_WEEK_WEEKDAY_DEGERBY,
    'svino-degerby': SUMMER_WEEK_WEEKDAY_SVINO
  },
  '2027-07-08': {
    description: SUMMER_WEEK_WEEKDAY_DESC,
    'degerby-svino': SUMMER_WEEK_WEEKDAY_DEGERBY,
    'svino-degerby': SUMMER_WEEK_WEEKDAY_SVINO
  },
  '2027-07-09': {
    description: SUMMER_WEEK_WEEKDAY_DESC,
    'degerby-svino': SUMMER_WEEK_WEEKDAY_DEGERBY,
    'svino-degerby': SUMMER_WEEK_WEEKDAY_SVINO
  },
  // 10/7 (Lördag): 06:15 -> 06:00 + turlista efter kl. 22:15
  '2027-07-10': {
    description: 'Avg. från Degerby kl. 06:15 ändras till kl. 06:00. Turlista efter kl. 22:15: Avg. från Degerby kl. 22:55 och 00:15, från Svinö kl. 23:35 och 00:55.',
    'degerby-svino': withSummerLateDegerby(withEarlyMorningDegerby(SATURDAY_DEGERBY_HIGH)),
    'svino-degerby': withSummerLateSvino(SATURDAY_SVINO_HIGH)
  },
  // 11/7 (Söndag): 06:30 -> 06:00 + turlista efter kl. 22:15
  '2027-07-11': {
    description: 'Avg. från Degerby kl. 06:30 ändras till kl. 06:00. Turlista efter kl. 22:15: Avg. från Degerby kl. 22:55 och 00:15, från Svinö kl. 23:35 och 00:55.',
    'degerby-svino': withSummerLateDegerby(withEarlyMorningDegerby(SUNDAY_DEGERBY_HIGH)),
    'svino-degerby': withSummerLateSvino(SUNDAY_SVINO_HIGH)
  },
  // 12/7 (Måndag): 06:30 -> 06:00 + extratur kl. 09:15 från Degerby och kl. 10:00 från Svinö
  '2027-07-12': {
    description: 'Avg. från Degerby kl. 06:30 ändras till kl. 06:00. Extratur kl. 09:15 från Degerby och kl. 10:00 från Svinö.',
    'degerby-svino': ['06:00','07:45','08:55','09:15','10:10','12:00','13:55','15:05','16:15','17:30','19:55','21:05','23:30'],
    'svino-degerby': ['07:10','08:20','09:30','10:00','10:45','13:15','14:30','15:40','16:55','18:05','20:30','21:40','00:05']
  },

  // 9. Lördag 6/11 2027 (Alla helgons dag): Söndagstrafik
  '2027-11-06': {
    description: 'Söndagstrafik.',
    'degerby-svino': SUNDAY_DEGERBY_LOW,
    'svino-degerby': SUNDAY_SVINO_LOW
  },

  // 10. Måndag 6/12 2027 (Självständighetsdagen): Söndagstrafik
  '2027-12-06': {
    description: 'Söndagstrafik.',
    'degerby-svino': SUNDAY_DEGERBY_LOW,
    'svino-degerby': SUNDAY_SVINO_LOW
  },

  // 11. Fredag 24/12 2027 (Julafton): Avslutas kl. 16:55 från Svinö, därefter beställningsturer 22:25 D / 23:00 S
  '2027-12-24': {
    description: 'Trafiken avslutas med avg. kl. 16:55 från Svinö, därefter körs beställningsturer kl. 22:25 från Degerby samt kl. 23:00 från Svinö mot beställning senast 23/12 kl. 21:30.',
    'degerby-svino': [...toTime(WEEKDAY_DEGERBY_LOW, '16:15'), '22:25'],
    'svino-degerby': [...toTime(WEEKDAY_SVINO_LOW, '16:55').filter(t => t !== '00:05'), '23:00']
  },

  // 12. Lördag 25/12 2027 (Juldagen): Inleds kl. 12:00 från Degerby, därefter söndagstrafik
  '2027-12-25': {
    description: 'Trafiken inleds kl. 12:00 från Degerby, därefter söndagstrafik.',
    'degerby-svino': fromTime(SUNDAY_DEGERBY_LOW, '12:00'),
    'svino-degerby': [...fromTime(SUNDAY_SVINO_LOW, '13:15'), '00:05']
  },

  // 13. Söndag 26/12 2027 (Annandag jul): Inleds kl. 10:10 från Degerby, därefter söndagstrafik
  '2027-12-26': {
    description: 'Trafiken inleds kl. 10:10 från Degerby, därefter söndagstrafik.',
    'degerby-svino': fromTime(SUNDAY_DEGERBY_LOW, '10:10'),
    'svino-degerby': [...fromTime(SUNDAY_SVINO_LOW, '10:45'), '00:05']
  },

  // 14. Fredag 31/12 2027 (Nyårsafton): Avslutas med avg. kl. 20:30 från Svinö
  '2027-12-31': {
    description: 'Trafiken avslutas med avg. kl. 20:30 från Svinö.',
    'degerby-svino': toTime(WEEKDAY_DEGERBY_LOW, '19:55'),
    'svino-degerby': toTime(WEEKDAY_SVINO_LOW, '20:30').filter(t => t !== '00:05')
  },

  // 15. Lördag 1/1 2028 (Nyårsdagen): Inleds kl. 10:10 från Degerby, därefter söndagstrafik
  '2028-01-01': {
    description: 'Trafiken inleds kl. 10:10 från Degerby, därefter söndagstrafik.',
    'degerby-svino': fromTime(SUNDAY_DEGERBY_LOW, '10:10'),
    'svino-degerby': [...fromTime(SUNDAY_SVINO_LOW, '10:45'), '00:05']
  }
};
