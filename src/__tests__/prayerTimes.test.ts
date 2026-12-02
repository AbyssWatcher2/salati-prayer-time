import { describe, expect, it } from 'vitest';
import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import {
  calculateDailySchedule,
  calculateMultiDaySchedule,
  formatCountdownHMS,
  formatTimeAr,
  getNextPrayerInfo,
  getDateKey,
  getPreviousDateKey,
} from '../lib/prayerTimes';
import { DEFAULT_SETTINGS } from '../lib/storage';

describe('Egypt prayer times calculation', () => {
  it('calculates strictly ordered prayer times for Cairo using Egyptian Survey Authority', () => {
    const date = new Date('2026-11-27T12:00:00Z'); // Nov 27, 2026
    const schedule = calculateDailySchedule(date, DEFAULT_SETTINGS);

    expect(schedule.prayers).toHaveLength(5);
    const [fajr, dhuhr, asr, maghrib, isha] = schedule.prayers;

    expect(fajr.startTime).toBeLessThan(schedule.sunrise);
    expect(schedule.sunrise).toBeLessThan(dhuhr.startTime);
    expect(dhuhr.startTime).toBeLessThan(asr.startTime);
    expect(asr.startTime).toBeLessThan(maghrib.startTime);
    expect(maghrib.startTime).toBeLessThan(isha.startTime);
    expect(isha.startTime).toBeLessThan(schedule.nextDayFajr);

    // Verify end times match the Egyptian prayer window boundaries
    expect(fajr.endTime).toBe(schedule.sunrise);
    expect(dhuhr.endTime).toBe(asr.startTime);
    expect(asr.endTime).toBe(maghrib.startTime);
    expect(maghrib.endTime).toBe(isha.startTime);
    expect(isha.endTime).toBe(schedule.nextDayFajr);
  });

  it('includes all 27 Egyptian governorates', () => {
    expect(EGYPT_GOVERNORATES).toHaveLength(27);
    expect(EGYPT_GOVERNORATES[0].id).toBe('cairo');
  });

  it('applies per-prayer minute offsets accurately', () => {
    const date = new Date('2026-11-27T12:00:00Z');
    const base = calculateDailySchedule(date, DEFAULT_SETTINGS);
    const shifted = calculateDailySchedule(date, {
      ...DEFAULT_SETTINGS,
      offsets: { ...DEFAULT_SETTINGS.offsets, dhuhr: 5, maghrib: -3 },
    });

    expect(shifted.prayers[1].startTime - base.prayers[1].startTime).toBe(5 * 60_000);
    expect(shifted.prayers[3].startTime - base.prayers[3].startTime).toBe(-3 * 60_000);
  });

  it('generates multi-day Egypt schedule tables and computes next prayer across midnight', () => {
    const date = new Date('2026-11-27T12:00:00Z');
    const days = calculateMultiDaySchedule(date, 7, DEFAULT_SETTINGS);
    expect(days).toHaveLength(7);

    const today = days[0];
    // Mid-day: right before Asr
    const asr = today.prayers[2];
    const beforeAsr = asr.startTime - 10 * 60_000;
    const nextMidday = getNextPrayerInfo(today, beforeAsr);
    expect(nextMidday.id).toBe('asr');
    expect(nextMidday.isTomorrow).toBe(false);
    expect(nextMidday.remainingMs).toBe(10 * 60_000);
    expect(formatCountdownHMS(nextMidday.remainingMs)).toBe('00:10:00');

    // After Isha: rolls to tomorrow's Fajr
    const isha = today.prayers[4];
    const afterIsha = isha.startTime + 30 * 60_000;
    const nextTomorrow = getNextPrayerInfo(today, afterIsha);
    expect(nextTomorrow.id).toBe('fajr');
    expect(nextTomorrow.isTomorrow).toBe(true);
    expect(nextTomorrow.startTime).toBe(today.nextDayFajr);
    expect(formatTimeAr(isha.startTime)).toMatch(/م$/);
  });
  it('rolls over at Cairo midnight, including when the device is configured abroad', () => {
    expect(getDateKey(new Date('2026-12-01T21:59:59Z'))).toBe('2026-12-01');
    const midnight = new Date('2026-12-01T22:00:00Z');
    expect(getDateKey(midnight)).toBe('2026-12-02');
    expect(getPreviousDateKey(midnight)).toBe('2026-12-01');
    expect(formatTimeAr(midnight.getTime())).toBe('12:00 ص');
    const schedule = calculateDailySchedule(midnight, DEFAULT_SETTINGS);
    expect(schedule.dayStartTime).toBe(midnight.getTime());
    expect(getNextPrayerInfo(schedule, midnight.getTime()).progressPercent).toBe(0);
    expect(calculateMultiDaySchedule(midnight, 2, DEFAULT_SETTINGS).map(s => s.dateKey))
      .toEqual(['2026-12-02', '2026-12-03']);
  });

  it('uses the summer offset in Cairo', () => {
    expect(formatTimeAr(Date.parse('2026-07-01T19:00:00Z'))).toBe('10:00 م');
    expect(getDateKey(new Date('2026-06-30T21:00:00Z'))).toBe('2026-07-01');
  });

});
