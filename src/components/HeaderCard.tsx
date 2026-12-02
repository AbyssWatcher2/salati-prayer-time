import { MapPin, Sparkles } from 'lucide-react';
import {
  formatCountdownHMS,
  formatGregorianDateAr,
  formatHijriDateAr,
  formatTimeAr,
} from '../lib/prayerTimes';
import type { NextPrayerInfo } from '../types/prayer';

interface HeaderCardProps {
  now: number;
  locationLabel: string;
  nextPrayer: NextPrayerInfo;
  prayedCountToday: number;
  onOpenSchedule: () => void;
}

export function HeaderCard({
  now,
  locationLabel,
  nextPrayer,
  prayedCountToday,
  onOpenSchedule,
}: HeaderCardProps) {
  const currentDate = new Date(now);
  const gregorianDate = formatGregorianDateAr(currentDate);
  const hijriDate = formatHijriDateAr(currentDate);

  return (
    <header className="space-y-3">
      {/* Next Prayer Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/90 via-[#0c1d19] to-[#081210] p-4 sm:p-5 text-white shadow-lg">
        <div className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 rounded-full bg-emerald-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -right-8 h-32 w-32 rounded-full bg-amber-500/10 blur-2xl" />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
              <Sparkles className="h-3 w-3 text-amber-400" />
              <span>الصلاة القادمة {nextPrayer.isTomorrow ? '(غدا)' : ''}</span>
            </div>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-white">
              صلاة {nextPrayer.arabicName}
            </h1>
            <p className="mt-0.5 text-sm text-emerald-100/80">
              موعدها:{' '}
              <span className="tabular-nums font-bold text-amber-300">
                {formatTimeAr(nextPrayer.startTime)}
              </span>
            </p>
          </div>

          <div className="text-left shrink-0">
            <span className="block text-[11px] font-medium text-emerald-200/80">
              فاضل عليها
            </span>
            <div className="tabular-nums mt-0.5 text-2xl sm:text-3xl font-black tracking-tight text-emerald-300">
              {formatCountdownHMS(nextPrayer.remainingMs)}
            </div>
          </div>
        </div>

        {/* Progress toward next prayer */}
        <div className="relative mt-3.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-l from-amber-400 to-emerald-400 transition-all duration-700"
              style={{ width: `${Math.round(nextPrayer.progressPercent)}%` }}
            />
          </div>
        </div>

        {/* Daily progress */}
        <div className="relative mt-3.5 flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="whitespace-nowrap font-bold text-emerald-200">
              اليوم: <span className="tabular-nums text-white">{prayedCountToday}/5</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSchedule}
            className="shrink-0 whitespace-nowrap rounded-lg bg-white/10 px-2.5 py-1 font-bold text-emerald-200 transition active:scale-95 hover:bg-white/20"
          >
            جدول مصر
          </button>
        </div>
        <div className="relative mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-emerald-100/75">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {locationLabel} · توقيت القاهرة
          </span>
          <span>{gregorianDate}{hijriDate && ` · ${hijriDate} هـ`}</span>
        </div>
      </div>
    </header>
  );
}
