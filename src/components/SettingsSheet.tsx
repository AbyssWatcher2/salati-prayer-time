import {
  Bell,
  Download,
  ChevronDown,
  Palette,
  MapPin,
  Moon,
  Navigation,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Sun,
  Volume2,
} from 'lucide-react';
import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import { PRAYER_NAMES_AR, PRAYER_ORDER } from '../lib/prayerTimes';
import type { NotificationPermState } from '../lib/notifications';
import type { ReminderSettings, SoundChoice } from '../types/prayer';

interface SettingsSheetProps {
  settings: ReminderSettings;
  notifPerm: NotificationPermState;
  canInstallPwa: boolean;
  gpsStatus: string | null;
  testBannerMsg: string | null;
  onUpdateSettings: (patch: Partial<ReminderSettings>) => void;
  onRequestNotifications: () => Promise<NotificationPermState>;
  onTestReminder: () => Promise<void>;
  onDetectGps: () => void;
  onInstallPwa: () => Promise<boolean>;
  onResetOffsets: () => void;
}

const INTERVAL_OPTIONS = [5, 10, 15, 20, 30];

const SOUND_OPTIONS: Array<{ value: SoundChoice; label: string }> = [
  { value: 'adhan-chime', label: 'نغمة أذان هادئة' },
  { value: 'gentle', label: 'تنبيه لطيف' },
  { value: 'strong', label: 'تنبيه قوي' },
  { value: 'silent', label: 'صامت (بدون صوت)' },
];

export function SettingsSheet({
  settings,
  notifPerm,
  canInstallPwa,
  gpsStatus,
  testBannerMsg,
  onUpdateSettings,
  onRequestNotifications,
  onTestReminder,
  onDetectGps,
  onInstallPwa,
  onResetOffsets,
}: SettingsSheetProps) {
  return (
    <section className="salati-view-stack">
      <p className="salati-settings-intro">خصّص صلاتي كما يناسبك. تبقى إعداداتك وسجلّك على هذا الجهاز.</p>
      <details className="salati-setting-group" open>
        <summary><Bell size={20} /><span><strong>التذكيرات والصوت</strong><small>الإذن، النغمة، وتكرار التنبيه</small></span><ChevronDown size={17} /></summary>
        <div className="salati-setting-body space-y-3">
        <div className="flex items-center justify-between">
          <strong className="text-xs">إذن إشعارات الهاتف</strong>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              notifPerm === 'granted'
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-amber-500/20 text-amber-400'
            }`}
          >
            {notifPerm === 'granted'
              ? 'الإشعارات مفعلة ✓'
              : notifPerm === 'denied'
                ? 'الإشعارات مرفوضة'
                : notifPerm === 'unsupported'
                  ? 'غير مدعومة هنا'
                  : 'تحتاج تفعيل'}
          </span>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl bg-[var(--bg-input)] p-3 text-xs">
          <span>
            <span id="automatic-reminders-title" className="block font-extrabold">
              تفعيل التذكير التلقائي بالصلاة (اختياري)
            </span>
            <span id="automatic-reminders-description" className="text-[11px] text-[var(--text-secondary)]">
              التذكير يعمل أثناء فتح صلاتي فقط. لا تُرسل تنبيهات عند إغلاقه.
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={settings.remindersEnabled}
            onChange={(e) => onUpdateSettings({ remindersEnabled: e.target.checked })}
            aria-labelledby="automatic-reminders-title"
            aria-describedby="automatic-reminders-description"
            className="h-5 w-5 shrink-0 accent-emerald-500"
          />
        </label>

        {notifPerm === 'denied' && <p className="salati-small">غيّر إذن صلاتي من إعدادات إشعارات الهاتف أو المتصفح، ثم افتح التطبيق من جديد.</p>}
        {notifPerm === 'unsupported' && <p className="salati-small">إشعارات الهاتف غير متاحة هنا. يمكنك استخدام التنبيه داخل صلاتي أثناء فتحه.</p>}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {notifPerm === 'default' && (
            <button
              type="button"
              onClick={() => void onRequestNotifications()}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-black text-slate-950 transition active:scale-95"
            >
              <Bell className="h-4 w-4" />
              تفعيل إشعارات الهاتف
            </button>
          )}

          <button
            type="button"
            onClick={() => void onTestReminder()}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-black text-emerald-300 transition active:scale-95"
          >
            <Volume2 className="h-4 w-4" />
            اختبار التذكير الآن
          </button>
        </div>

        {testBannerMsg && (
          <p className="rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300">
            {testBannerMsg}
          </p>
        )}

        {/* Interval */}
        <div className="pt-1">
          <label className="block text-xs font-bold text-[var(--text-secondary)]">
            تكرار التذكير كل:
          </label>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {INTERVAL_OPTIONS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onUpdateSettings({ reminderIntervalMinutes: mins })}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  settings.reminderIntervalMinutes === mins
                    ? 'bg-emerald-500 text-slate-950'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-primary)]'
                }`}
              >
                {mins} د
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-2.5 pt-2">
          <label className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-input)] p-3 text-xs">
            <div>
              <span className="block font-extrabold">
                استمرار التذكير حتى بعد انتهاء وقت الصلاة
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]">
                يتكرر أثناء فتح التطبيق إلى أن تسجّل الصلاة
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.continueAfterEnd}
              onChange={(e) => onUpdateSettings({ continueAfterEnd: e.target.checked })}
              className="h-5 w-5 accent-emerald-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-input)] p-3 text-xs">
            <div>
              <span className="block font-extrabold">إظهار صلوات أمس غير المسجّلة</span>
              <span className="text-[11px] text-[var(--text-secondary)]">
                تظهر في قائمة اليوم لتسجيلها أو تخطّيها
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.carryOverYesterday}
              onChange={(e) => onUpdateSettings({ carryOverYesterday: e.target.checked })}
              className="h-5 w-5 accent-emerald-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-input)] p-3 text-xs">
            <span className="font-extrabold">اهتزاز الهاتف مع التذكير</span>
            <input
              type="checkbox"
              checked={settings.vibrationEnabled}
              onChange={(e) => onUpdateSettings({ vibrationEnabled: e.target.checked })}
              className="h-5 w-5 accent-emerald-500"
            />
          </label>
        </div>

        {/* Sound choice */}
        <div>
          <label className="block text-xs font-bold text-[var(--text-secondary)]">نغمة التذكير</label>
          <select
            aria-label="نغمة التذكير"
            value={settings.sound}
            onChange={(e) => onUpdateSettings({ sound: e.target.value as SoundChoice })}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] outline-none focus:border-emerald-500"
          >
            {SOUND_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        </div>
      </details>
      <details className="salati-setting-group">
        <summary><MapPin size={20} /><span><strong>الموقع وطريقة الحساب</strong><small>المحافظة، العصر، وضبط الدقائق</small></span><ChevronDown size={17} /></summary>
        <div className="salati-setting-body space-y-3">
        <div className="flex items-center gap-2">
          <select
            aria-label="اختر المحافظة"
            value={settings.customLocation ? '__gps__' : settings.governorateId}
            onChange={(e) => {
              if (e.target.value !== '__gps__') {
                onUpdateSettings({
                  governorateId: e.target.value,
                  customLocation: null,
                });
              }
            }}
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] outline-none focus:border-emerald-500"
          >
            {settings.customLocation && (
              <option value="__gps__">{settings.customLocation.labelAr}</option>
            )}
            {EGYPT_GOVERNORATES.map((gov) => (
              <option key={gov.id} value={gov.id}>
                {gov.nameAr} — {gov.regionAr}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onDetectGps}
            className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs font-bold text-emerald-400"
          >
            <Navigation className="h-3.5 w-3.5" />
            GPS
          </button>
        </div>

        {gpsStatus && <p className="text-[11px] text-amber-400">{gpsStatus}</p>}

        {/* Asr Madhab */}
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-input)] p-3 text-xs">
          <div>
            <span className="block font-extrabold">مذهب صلاة الْعَصْر</span>
            <span className="text-[11px] text-[var(--text-secondary)]">
              مصر تستخدم مذهب الجمهور (الشافعي) رسميا
            </span>
          </div>
          <div className="inline-flex rounded-lg bg-black/20 p-1 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => onUpdateSettings({ asrMadhab: 'shafi' })}
              className={`rounded-md px-2.5 py-1 ${
                settings.asrMadhab === 'shafi'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              الجمهور
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ asrMadhab: 'hanafi' })}
              className={`rounded-md px-2.5 py-1 ${
                settings.asrMadhab === 'hanafi'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              الحنفي
            </button>
          </div>
        </div>

        {/* Fine tune offsets */}
        <div className="pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              ضبط يدوي بالدقائق (للتطابق مع المسجد)
            </span>
            <button
              type="button"
              onClick={onResetOffsets}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400"
            >
              <RotateCcw className="h-3 w-3" />
              تصفير
            </button>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {PRAYER_ORDER.map((id) => (
              <div
                key={id}
                className="flex flex-col items-center rounded-xl bg-[var(--bg-input)] p-2 text-[11px]"
              >
                <span className="font-bold">{PRAYER_NAMES_AR[id]}</span>
                <input
                  type="number"
                  min={-30}
                  max={30}
                  value={settings.offsets[id]}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    onUpdateSettings({
                      offsets: { ...settings.offsets, [id]: Math.max(-30, Math.min(30, val)) },
                    });
                  }}
                  className="tabular-nums mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-transparent py-1 text-center font-bold outline-none"
                />
              </div>
            ))}
          </div>
        </div>
        </div>
      </details>
      <details className="salati-setting-group">
        <summary><Palette size={20} /><span><strong>المظهر</strong><small>فاتح أو داكن</small></span><ChevronDown size={17} /></summary>
        <div className="salati-setting-body">
        {/* Theme */}
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-input)] p-3 text-xs">
          <div>
            <span className="block font-extrabold">نمط العرض</span>
            <span className="text-[11px] text-[var(--text-secondary)]">
              اختر بين المظهر الفاتح والداكن.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 font-bold"
          >
            {settings.theme === 'dark' ? (
              <>
                <Moon className="h-4 w-4 text-amber-400" />
                داكن
              </>
            ) : (
              <>
                <Sun className="h-4 w-4 text-amber-500" />
                فاتح
              </>
            )}
          </button>
        </div>

        </div>
      </details>
      <details className="salati-setting-group">
        <summary><Smartphone size={20} /><span><strong>التثبيت على الهاتف</strong><small>آيفون وأندرويد</small></span><ChevronDown size={17} /></summary>
        <div className="salati-setting-body space-y-3">
        {canInstallPwa && (
          <button
            type="button"
            onClick={() => void onInstallPwa()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-black text-slate-950"
          >
            <Download className="h-4 w-4" />
            تثبيت «صلاتي» كتطبيق على الشاشة الرئيسية
          </button>
        )}

        <div className="space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="rounded-xl bg-[var(--bg-input)] p-3 space-y-1">
            <p className="font-extrabold text-emerald-400">لهواتف أندرويد (Android):</p>
            <p>
              ١. افتح الرابط في <strong className="text-[var(--text-primary)]">Chrome</strong> واضغط{' '}
              <strong className="text-[var(--text-primary)]">⋮ ← إضافة إلى الشاشة الرئيسية</strong>.
            </p>
            <p>
              ٢. افتح صلاتي من أيقونته. تعمل التذكيرات أثناء فتح التطبيق فقط.
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-input)] p-3 space-y-1">
            <p className="font-extrabold text-amber-400">لهواتف آيفون (iPhone / iOS):</p>
            <p>
              ١. افتح الرابط في متصفح <strong className="text-[var(--text-primary)]">Safari</strong>{' '}
              واضغط زر المشاركة <strong className="text-[var(--text-primary)]">(Share)</strong> ثم{' '}
              <strong className="text-[var(--text-primary)]">إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
            </p>
            <p>
              ٢. افتح التطبيق من أيقونته على الشاشة الرئيسية ثم اضغط{' '}
              <strong className="text-[var(--text-primary)]">«تفعيل إشعارات الهاتف»</strong>{' '}
              إذا ظهر الخيار. التذكير لا يعمل والتطبيق مغلق.
            </p>
          </div>

          <p className="flex items-start gap-1.5 pt-0.5 text-[11px] text-amber-400/90">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              إشعارات الهاتف، إذا كانت مدعومة، تتطلب رابط <strong>HTTPS</strong>.
            </span>
          </p>
        </div>
        </div>
      </details>
    </section>
  );
}
