import { useState } from 'react';
import { Check, Flame, Minus } from 'lucide-react';
import { formatGregorianDateAr, formatShortDateAr, getDateKey, PRAYER_NAMES_AR, PRAYER_ORDER, shiftEgyptDate } from '../lib/prayerTimes';
import { arabicDigits } from './ArabicTime';
import { countPrayedInDay } from '../lib/reminderEngine';
import type { LogsByDate } from '../types/prayer';

interface WeekHistoryProps { now: number; logsByDate: LogsByDate; streak: number }
const ar = new Intl.NumberFormat('ar-EG');

export function WeekHistory({ now, logsByDate, streak }: WeekHistoryProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const days = Array.from({ length: 7 }, (_, idx) => {
    const date = shiftEgyptDate(new Date(now), -idx);
    const key = getDateKey(date);
    const log = logsByDate[key];
    return { key, date, label: idx === 0 ? 'اليوم' : idx === 1 ? 'أمس' : arabicDigits(formatShortDateAr(date)), log, completed: countPrayedInDay(log) };
  });
  const total = days.reduce((sum, d) => sum + d.completed, 0);
  const selected = days.find(d => d.key === selectedKey) ?? days[0];

  return (
    <section className="salati-view-stack">
      <div className="salati-history-hero">
        <div><p>متابعة آخر سبعة أيام</p><h2>{ar.format(total)} <small>من ٣٥ صلاة</small></h2></div>
        <div><Flame aria-hidden="true" size={19} /><span>{ar.format(streak)} يوم متتالٍ</span></div>
      </div>
      <div className="salati-panel">
        <h2>الأسبوع الأخير</h2>
        <p className="salati-small">اختر يومًا لعرض الصلوات المسجّلة.</p>
        <div className="salati-week" aria-label="أيام السجل">
          {days.map((day) => <button key={day.key} type="button" aria-pressed={selected.key === day.key} onClick={() => setSelectedKey(day.key)}>
            <span>{day.label}</span>
            <div className="salati-week-meter" aria-hidden="true"><i style={{ height: `${day.completed * 20}%` }} /></div>
            <strong>{ar.format(day.completed)} من ٥</strong>
          </button>)}
        </div>
      </div>
      <div className="salati-panel">
        <h2>{arabicDigits(formatGregorianDateAr(selected.date))}</h2>
        <ul className="salati-history-list">
          {PRAYER_ORDER.map((id) => {
            const record = selected.log?.[id];
            return <li key={id}><strong>{PRAYER_NAMES_AR[id]}</strong><span data-done={Boolean(record?.prayed)}>
              {record?.prayed ? <Check size={15} aria-hidden="true" /> : <Minus size={15} aria-hidden="true" />}
              {record?.prayed ? (record.statusWhenPrayed === 'late' ? 'سُجّلت بعد الوقت' : 'سُجّلت في وقتها') : 'غير مسجّلة'}
            </span></li>;
          })}
        </ul>
      </div>
    </section>
  );
}
