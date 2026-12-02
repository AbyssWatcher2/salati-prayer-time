import { Bell, BellOff, Check, CheckCircle2, Clock, RotateCcw, Sun, X } from 'lucide-react';
import { ArabicTime, arabicDigits } from './ArabicTime';
import {
  formatDurationArabic,
  formatShortMMSS,
} from '../lib/prayerTimes';
import { getNextReminderAt, getPrayerStatus } from '../lib/reminderEngine';
import type {
  DailySchedule,
  DayLog,
  PrayerId,
  PrayerScheduleItem,
  ReminderSettings,
} from '../types/prayer';

interface PrayerChecklistProps {
  now: number;
  schedule: DailySchedule;
  dayLog: DayLog;
  prayedCount: number;
  settings: ReminderSettings;
  yesterdayUnprayed: PrayerScheduleItem[];
  onTogglePrayer: (id: PrayerId) => void;
  onToggleMutePrayer: (id: PrayerId) => void;
  onToggleAllReminders: (enabled: boolean) => void;
  onMarkYesterdayPrayer: (id: PrayerId) => void;
  onDismissYesterdayPrayer: (id: PrayerId) => void;
}

export function PrayerChecklist({
  now,
  schedule,
  dayLog,
  prayedCount,
  settings,
  yesterdayUnprayed,
  onTogglePrayer,
  onToggleMutePrayer,
  onToggleAllReminders,
  onMarkYesterdayPrayer,
  onDismissYesterdayPrayer,
}: PrayerChecklistProps) {
  const nextId = schedule.prayers.find((prayer) => now < prayer.startTime)?.id;
  const unlogged = schedule.prayers.filter((prayer) => now >= prayer.endTime && !dayLog[prayer.id].prayed).length;

  return (
    <section className="salati-prayers" aria-labelledby="prayer-list-heading">
      <div className="space-y-1 px-1">
        <div className="flex items-center justify-between gap-2">
          <h2 id="prayer-list-heading" className="salati-section-title">صلوات اليوم</h2>
          <button
            type="button"
            aria-label="التذكير"
            aria-pressed={settings.remindersEnabled}
            onClick={() => onToggleAllReminders(!settings.remindersEnabled)}
            className="salati-reminder-toggle"
          >
            {settings.remindersEnabled ? (
              <Bell className="h-4 w-4" aria-hidden="true" />
            ) : (
              <BellOff className="h-4 w-4" aria-hidden="true" />
            )}
            {settings.remindersEnabled ? 'التذكير مفعّل' : 'التذكير متوقّف'}
          </button>
        </div>
        <div className="salati-checklist-progress">
          <span>سُجّل {arabicDigits(prayedCount)} من ٥</span>
          <div className="salati-segments" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => <i key={i} data-complete={i < prayedCount} />)}
          </div>
          {unlogged > 0 && <span className="salati-unlogged">لم يُسجّل بعد انتهاء الوقت: {arabicDigits(unlogged)}</span>}
        </div>
        <p className="salati-small">تعمل التذكيرات أثناء عرض التطبيق فقط.</p>
      </div>

      <div className="space-y-2.5">
        {schedule.prayers.map((prayer) => {
          const record = dayLog[prayer.id];
          const status = getPrayerStatus(prayer, record, now);
          const nextReminderAt = getNextReminderAt(prayer, record, settings);
          const nextReminderRemainingMs =
            nextReminderAt !== null ? Math.max(0, nextReminderAt - now) : null;

          const isPrayed = status === 'prayed';
          const isMuted = status === 'muted';
          const muteLabel = isMuted ? `إعادة تذكير ${prayer.arabicName}` : `إيقاف تذكير ${prayer.arabicName}`;
          const isDue = status === 'due';
          const isOverdue = status === 'overdue';
          const isUpcoming = status === 'upcoming';
          const isCurrent = prayer.startTime <= now && now < prayer.endTime;

          return (
            <div key={prayer.id} className="space-y-2.5">
              <div
                className="salati-prayer-card"
                data-current={isCurrent}
                data-status={status}
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Left/Right Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-base font-extrabold ${
                          isPrayed ? 'text-emerald-400' : ''
                        }`}
                      >
                        {prayer.arabicName}
                      </span>

                      {isPrayed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-400">
                          <Check className="h-3 w-3" />
                          {record.statusWhenPrayed === 'late' ? 'سُجّلت بعد الوقت' : 'سُجّلت في وقتها'}
                        </span>
                      )}

                      {isMuted && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/20 px-2 py-0.5 text-[11px] font-bold text-[var(--text-secondary)]">
                          التذكير متوقّف
                        </span>
                      )}

                      {isDue && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                          <Bell className="h-3 w-3" />
                          حان وقتها
                        </span>
                      )}

                      {isOverdue && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-400">
                          انتهى وقتها
                        </span>
                      )}

                      {isUpcoming && prayer.id === nextId && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/15 px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                          القادمة
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                      <span>
                        الأذان:{' '}
                        <strong className="tabular-nums text-[var(--text-primary)]">
                          <ArabicTime timestamp={prayer.startTime} />
                        </strong>
                      </span>
                      <span>
                        ينتهي:{' '}
                        <span className="tabular-nums"><ArabicTime timestamp={prayer.endTime} /></span>
                      </span>
                    </div>

                    {/* Dynamic sub-line */}
                    {isPrayed && record.prayedAt ? (
                      <p className="mt-1 text-[11px] font-medium text-emerald-400/90">
                        سُجّلت الساعة <ArabicTime timestamp={record.prayedAt} />
                      </p>
                    ) : isDue && nextReminderRemainingMs !== null ? (
                      <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>
                          التذكير التالي بعد{' '}
                          <span className="tabular-nums font-extrabold">
                            <bdi dir="ltr">{arabicDigits(formatShortMMSS(nextReminderRemainingMs))}</bdi>
                          </span>
                        </span>
                      </p>
                    ) : isDue ? (
                      <p className="mt-1 text-[11px] text-emerald-400">
                        الوقت المتبقّي: {formatDurationArabic(prayer.endTime - now)}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTogglePrayer(prayer.id)}
                      aria-pressed={isPrayed}
                      aria-label={isPrayed ? `إلغاء تسجيل ${prayer.arabicName}` : `صليت ${prayer.arabicName}`}
                      className="salati-log-button"
                    >
                      {isPrayed ? (
                        <>
                          <CheckCircle2 size={17} aria-hidden="true" />
                          <span>مسجّلة</span>
                        </>
                      ) : (
                        <>
                          <Check size={17} aria-hidden="true" />
                          <span>صليت</span>
                        </>
                      )}
                    </button>
                    {!isPrayed && (
                      <button
                        type="button"
                        onClick={() => onToggleMutePrayer(prayer.id)}
                        aria-label={muteLabel}
                        title={muteLabel}
                        className="salati-mute-button"
                        aria-pressed={isMuted}
                      >
                        {isMuted ? (
                          <BellOff size={18} aria-hidden="true" />
                        ) : (
                          <Bell size={18} aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Subtle Sunrise row right after Fajr */}
              {prayer.id === 'fajr' && (
                <div className="flex items-center justify-between rounded-xl border border-dashed border-[var(--border-subtle)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
                  <div className="flex items-center gap-2">
                    <Sun className="h-4 w-4 text-amber-400" />
                    <span className="font-semibold">الشُّرُوق · نهاية وقت الفجر</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums font-bold text-[var(--text-primary)]">
                      <ArabicTime timestamp={schedule.sunrise} />
                    </span>
                    {now < schedule.sunrise && (
                      <span className="text-[11px] text-amber-400">
                        متبقٍ {formatDurationArabic(schedule.sunrise - now)}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Yesterday carryover section if enabled */}
      {yesterdayUnprayed.length > 0 && (
        <div className="surface-elevated rounded-2xl border border-amber-500/30 p-3.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-400">
            <RotateCcw className="h-4 w-4" />
            <span>صلوات لم تُسجَّل أمس</span>
          </div>
          <div className="mt-2.5 space-y-2">
            {yesterdayUnprayed.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl bg-black/20 px-3 py-2 text-xs"
              >
                <span className="font-bold">صلاة {p.arabicName} (أمس)</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onMarkYesterdayPrayer(p.id)}
                    className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-400"
                  >
                    تسجيل الصلاة
                  </button>
                  <button
                    type="button"
                    onClick={() => onDismissYesterdayPrayer(p.id)}
                    aria-label={`إخفاء ${p.arabicName} من تذكيرات الأمس`}
                    className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
