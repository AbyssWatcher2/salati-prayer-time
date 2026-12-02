import { MapPin, Moon, Sun } from 'lucide-react';
import {
  formatCountdownHMS, formatGregorianDateAr, formatHijriDateAr,
} from '../lib/prayerTimes';
import { ArabicTime, arabicDigits } from './ArabicTime';
import type { NextPrayerInfo } from '../types/prayer';

interface HeaderCardProps {
  now: number;
  locationLabel: string;
  nextPrayer: NextPrayerInfo;
  onOpenSchedule: () => void;
}

export function HeaderCard({ now, locationLabel, nextPrayer, onOpenSchedule }: HeaderCardProps) {
  const date = new Date(now);
  const hijri = formatHijriDateAr(date);
  const night = ['fajr', 'maghrib', 'isha'].includes(nextPrayer.id);
  const SkyIcon = night ? Moon : Sun;

  return (
    <header className="salati-today-header">
      <div className="salati-dayline">
        <div>
          <p>{arabicDigits(hijri || formatGregorianDateAr(date))}</p>
          {hijri && <span>{arabicDigits(formatGregorianDateAr(date))}</span>}
        </div>
        <button type="button" onClick={onOpenSchedule} className="salati-location" aria-label="عرض الجدول واختيار موقع الصلاة">
          <MapPin size={15} aria-hidden="true" /> <span>{locationLabel}</span>
        </button>
      </div>

      <section className="salati-hero" aria-labelledby="next-prayer-heading">
        <div className="salati-arch" aria-hidden="true"><i /><i /><i /><SkyIcon size={40} strokeWidth={1.15} /></div>
        <div className="salati-hero-copy">
          <p className="salati-eyebrow"><span /> الصلاة القادمة{nextPrayer.isTomorrow ? ' · غدًا' : ''}</p>
          <h1 id="next-prayer-heading">صلاة {nextPrayer.arabicName}</h1>
          <div className="salati-hero-times">
            <div className="salati-adhan">
              <span>وقت الأذان</span>
              <ArabicTime timestamp={nextPrayer.startTime} />
            </div>
            <div className="salati-countdown">
              <span>الوقت المتبقّي</span>
              <bdi className="tabular-nums" dir="ltr">{arabicDigits(formatCountdownHMS(nextPrayer.remainingMs))}</bdi>
            </div>
          </div>
        </div>
        <div className="salati-hero-footer">
          <div className="salati-time-progress" aria-hidden="true"><span style={{ width: `${Math.round(nextPrayer.progressPercent)}%` }} /></div>
          <span>بتوقيت القاهرة</span>
        </div>
      </section>
    </header>
  );
}
