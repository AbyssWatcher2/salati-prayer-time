import { useState } from 'react';
import { Check, CircleCheck, Settings2 } from 'lucide-react';
import { ActiveReminderBanner } from './components/ActiveReminderBanner';
import { BottomNav, type AppTab } from './components/BottomNav';
import { EgyptScheduleTable } from './components/EgyptScheduleTable';
import { HeaderCard } from './components/HeaderCard';
import { PrayerChecklist } from './components/PrayerChecklist';
import { SettingsSheet } from './components/SettingsSheet';
import { WeekHistory } from './components/WeekHistory';
import { ArabicTime } from './components/ArabicTime';
import { usePrayerReminderApp } from './hooks/usePrayerReminderApp';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const app = usePrayerReminderApp();
  const currentPrayer = app.schedule.prayers.find((prayer) => app.now >= prayer.startTime && app.now < prayer.endTime);

  const tabs: Record<AppTab, string> = { today: 'اليوم', schedule: 'المواقيت', history: 'السجل', settings: 'الإعدادات' };
  const openTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="app-shell min-h-dvh">
      <div className="safe-top-bar fixed top-0 left-0 right-0 z-50" aria-hidden="true" />
      <main className="salati-container">
        <div className="salati-top">
          <div className="salati-brand">
            <span className="salati-brand-icon"><img src="./icons/salati.svg" alt="" width="42" height="42" /></span>
            <div><strong>صلاتي</strong><span>مواقيت الصلاة في مصر</span></div>
          </div>
          {activeTab !== 'settings' && <button type="button" onClick={() => openTab('settings')} className="salati-icon-button" aria-label="فتح الإعدادات"><Settings2 size={20} aria-hidden="true" /></button>}
        </div>
        {activeTab !== 'today' && <h1 className="salati-page-title">{tabs[activeTab]}</h1>}
        {activeTab === 'today' && (
          <HeaderCard
            now={app.now}
            locationLabel={app.locationLabel}
            nextPrayer={app.nextPrayer}
            onOpenSchedule={() => openTab('schedule')}
          />
        )}

        {app.settings.remindersEnabled && app.notifPerm === 'default' && activeTab === 'today' && (
          <div className="surface-elevated flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              فعّل الإشعارات لتظهر التذكيرات أثناء فتح صلاتي.
            </span>
            <button
              type="button"
              onClick={() => void app.handleRequestNotifications()}
              className="shrink-0 rounded-xl bg-emerald-500 px-3 py-1.5 font-black text-slate-950 transition active:scale-95"
            >
              تفعيل
            </button>
          </div>
        )}

        {activeTab === 'today' && (
          <>
            {currentPrayer && (
              <section className="salati-current-shortcut" aria-label="الصلاة الحالية">
                <div className="salati-current-copy">
                  <span>الصلاة الحالية</span>
                  <strong>{currentPrayer.arabicName}</strong>
                  <span>ينتهي وقتها <ArabicTime timestamp={currentPrayer.endTime} /></span>
                </div>
                {app.todayLog[currentPrayer.id].prayed ? (
                  <span className="salati-current-done" role="status"><CircleCheck size={17} aria-hidden="true" /> سُجّلت</span>
                ) : (
                  <button type="button" onClick={() => app.togglePrayer(currentPrayer.id)} aria-label={`سجّل صلاة ${currentPrayer.arabicName} الحالية`}>
                    <Check size={17} aria-hidden="true" /> صلّيت
                  </button>
                )}
              </section>
            )}
            <PrayerChecklist
              now={app.now}
              schedule={app.schedule}
              dayLog={app.todayLog}
              prayedCount={app.prayedCountToday}
              settings={app.settings}
              yesterdayUnprayed={app.yesterdayUnprayed}
              onTogglePrayer={(id) => app.togglePrayer(id)}
              onToggleMutePrayer={(id) => app.toggleMutePrayer(id)}
              onToggleAllReminders={(enabled) => app.updateSettings({ remindersEnabled: enabled })}
              onMarkYesterdayPrayer={(id) => app.markPrayersDone([id], app.yesterdayKey)}
              onDismissYesterdayPrayer={app.dismissYesterdayPrayer}
            />

            <details className="salati-reminder-details" open={app.activeAlert?.isTest || undefined}>
              <summary>إدارة التذكيرات</summary>
              <ActiveReminderBanner
                now={app.now}
                pendingPrayers={app.evaluation.pendingPrayers}
                activeAlert={app.activeAlert}
                intervalMinutes={app.settings.reminderIntervalMinutes}
                onMarkAllPrayed={(ids) => app.markPrayersDone(ids)}
                onMarkSinglePrayed={(id) => app.togglePrayer(id)}
                onMuteSinglePrayer={(id) => app.toggleMutePrayer(id)}
                onMuteAllPending={(ids) => app.mutePrayers(ids)}
                onSnooze={(ids) => app.snoozePendingPrayers(ids)}
                onDismissTest={app.dismissAlertPopup}
              />
              {app.evaluation.pendingPrayers.length === 0 && !app.activeAlert?.isTest && (
                <p className="salati-reminder-empty">لا توجد تنبيهات معلّقة. تعمل التذكيرات أثناء فتح صلاتي.</p>
              )}
            </details>
          </>
        )}

        {activeTab === 'schedule' && (
          <EgyptScheduleTable
            now={app.now}
            todaySchedule={app.schedule}
            monthSchedules={app.monthSchedules}
            todayLog={app.todayLog}
            settings={app.settings}
            locationLabel={app.locationLabel}
            onChangeGovernorate={(govId) =>
              app.updateSettings({ governorateId: govId, customLocation: null })
            }
            onDetectGps={app.detectGpsLocation}
            gpsStatus={app.gpsStatus}
          />
        )}

        {activeTab === 'history' && (
          <WeekHistory now={app.now} logsByDate={app.logsByDate} streak={app.streak} />
        )}

        {activeTab === 'settings' && (
          <SettingsSheet
            settings={app.settings}
            notifPerm={app.notifPerm}
            canInstallPwa={app.canInstallPwa}
            gpsStatus={app.gpsStatus}
            testBannerMsg={app.testBannerMsg}
            onUpdateSettings={app.updateSettings}
            onRequestNotifications={app.handleRequestNotifications}
            onTestReminder={app.triggerTestReminder}
            onDetectGps={app.detectGpsLocation}
            onInstallPwa={app.triggerPwaInstall}
            onResetOffsets={app.resetAllOffsets}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        pendingCount={app.evaluation.pendingPrayers.length}
        onSelectTab={openTab}
      />
    </div>
  );
}

export default App;
