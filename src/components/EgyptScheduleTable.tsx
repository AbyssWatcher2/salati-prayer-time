import { Fragment, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, LocateFixed, MapPin, Sun } from 'lucide-react';
import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import { formatGregorianDateAr, formatHijriDateAr, formatShortDateAr } from '../lib/prayerTimes';
import { ArabicTime, arabicDigits } from './ArabicTime';
import { getPrayerStatus } from '../lib/reminderEngine';
import type { DailySchedule, DayLog, ReminderSettings } from '../types/prayer';

interface EgyptScheduleTableProps {
  now: number;
  todaySchedule: DailySchedule;
  monthSchedules: DailySchedule[];
  todayLog: DayLog;
  settings: ReminderSettings;
  locationLabel: string;
  onChangeGovernorate: (govId: string) => void;
  onDetectGps: () => void;
  gpsStatus: string | null;
}

export function EgyptScheduleTable({ now, todaySchedule, monthSchedules, todayLog, settings, locationLabel, onChangeGovernorate, onDetectGps, gpsStatus }: EgyptScheduleTableProps) {
  const [range, setRange] = useState(7);
  const [selectedKey, setSelectedKey] = useState(todaySchedule.dateKey);
  const days = monthSchedules.slice(0, range);
  const selected = days.find((day) => day.dateKey === selectedKey) ?? todaySchedule;
  const index = Math.max(0, days.findIndex((day) => day.dateKey === selected.dateKey));
  const isToday = selected.dateKey === todaySchedule.dateKey;
  const badges = { prayed: 'مسجّلة', muted: 'بلا تذكير', due: 'وقتها الآن', overdue: 'انتهى وقتها', upcoming: 'قادمة' };

  return (
    <section className="salati-view-stack">
      <div className="salati-panel">
        <div className="salati-panel-title"><MapPin size={20} aria-hidden="true" /><div><h2>المحافظة أو الموقع</h2><p>مواقيت محسوبة بالطريقة المصرية · توقيت القاهرة</p></div></div>
        <div className="salati-inline-controls">
          <select aria-label="اختر المحافظة" value={settings.customLocation ? '__gps__' : settings.governorateId} onChange={(e) => {
            if (e.currentTarget.value !== '__gps__') onChangeGovernorate(e.currentTarget.value);
          }}>
            {settings.customLocation && <option value="__gps__">{settings.customLocation.labelAr}</option>}
            {EGYPT_GOVERNORATES.map((gov) => <option key={gov.id} value={gov.id}>{gov.nameAr} — {gov.regionAr}</option>)}
          </select>
          <button className="salati-outline-btn" type="button" onClick={onDetectGps}><LocateFixed size={16} aria-hidden="true" /> موقعي</button>
        </div>
        {gpsStatus && <p className="salati-small" role="status">{gpsStatus}</p>}
        <a className="salati-source" href="https://www.esa.gov.eg/praytimes.aspx" target="_blank" rel="noopener noreferrer">الجدول الرسمي للهيئة المصرية العامة للمساحة</a>
      </div>

      <div className="salati-panel">
        <div className="salati-panel-title"><CalendarDays size={20} aria-hidden="true" /><div><h2>تقويم المواقيت</h2><p>{locationLabel} · اختر يومًا لعرض مواقيته</p></div></div>
        <div className="salati-segmented" aria-label="نطاق التقويم">
          {[7, 30].map((n) => <button key={n} type="button" aria-pressed={range === n} onClick={() => {
            setRange(n);
            if (index >= n) setSelectedKey(todaySchedule.dateKey);
          }}>{n === 7 ? '٧ أيام' : '٣٠ يومًا'}</button>)}
        </div>
        <div className="salati-inline-controls salati-calendar-controls">
          <button className="salati-outline-btn" type="button" aria-label="اليوم السابق" disabled={index <= 0} onClick={() => setSelectedKey(days[index - 1].dateKey)}><ChevronRight size={18} /></button>
          <select aria-label="يوم المواقيت" value={selected.dateKey} onChange={(e) => setSelectedKey(e.currentTarget.value)}>
            {days.map((day, i) => <option key={day.dateKey} value={day.dateKey}>{i === 0 ? 'اليوم · ' : ''}{arabicDigits(formatShortDateAr(day.date))}</option>)}
          </select>
          <button className="salati-outline-btn" type="button" aria-label="اليوم التالي" disabled={index >= days.length - 1} onClick={() => setSelectedKey(days[index + 1].dateKey)}><ChevronLeft size={18} /></button>
        </div>
      </div>

      <div className="salati-panel salati-schedule-day">
        <header><h2>{arabicDigits(formatGregorianDateAr(selected.date))}</h2><p>{arabicDigits(formatHijriDateAr(selected.date))}</p></header>
        <dl>
          {selected.prayers.map((prayer) => {
            const status = isToday ? getPrayerStatus(prayer, todayLog[prayer.id], now) : null;
            return (
              <Fragment key={prayer.id}>
                <div className="salati-time-row" data-badge={status ?? undefined}>
                  <dt>{prayer.arabicName}{status && <small>{badges[status]}</small>}</dt>
                  <dd><ArabicTime timestamp={prayer.startTime} /></dd>
                </div>
                {prayer.id === 'fajr' && <div className="salati-time-row salati-sunrise"><dt><Sun size={15} aria-hidden="true" /> الشُّرُوق</dt><dd><ArabicTime timestamp={selected.sunrise} /></dd></div>}
              </Fragment>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
