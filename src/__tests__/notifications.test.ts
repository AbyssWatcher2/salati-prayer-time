import { afterEach, describe, expect, it, vi } from 'vitest';
import { getNotificationPermission, sendPrayerNotification, type PrayerNotificationPayload } from '../lib/notifications';

const payload: PrayerNotificationPayload = {
  title: 'صلاتي', body: 'تذكير', dateKey: '2026-12-02', prayerIds: ['asr'], overdue: false,
};

function mockBrowser(permission: NotificationPermission, ready: Promise<unknown>) {
  const Notification = Object.assign(vi.fn(function () { /* browser constructor */ }), { permission });
  vi.stubGlobal('Notification', Notification);
  vi.stubGlobal('window', { Notification });
  vi.stubGlobal('navigator', { serviceWorker: { ready } });
  return Notification;
}

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('local prayer notifications', () => {
  it('reports missing permission without sending', async () => {
    const showNotification = vi.fn();
    mockBrowser('denied', Promise.resolve({ showNotification }));
    expect(getNotificationPermission()).toBe('denied');
    expect(await sendPrayerNotification(payload)).toBe(false);
    expect(showNotification).not.toHaveBeenCalled();
  });

  it('keeps test notices separate and prevents prayer-log changes from test actions', async () => {
    const showNotification = vi.fn().mockResolvedValue(undefined);
    mockBrowser('granted', Promise.resolve({ showNotification }));
    expect(await sendPrayerNotification({ ...payload, isTest: true })).toBe(true);
    expect(showNotification).toHaveBeenCalledWith(payload.title, expect.objectContaining({
      tag: 'salati-notification-test', actions: [],
    }));
    await sendPrayerNotification(payload);
    expect(showNotification).toHaveBeenLastCalledWith(payload.title, expect.objectContaining({
      tag: 'salati-prayer-reminder',
      actions: expect.arrayContaining([expect.objectContaining({ action: 'mark-prayed' })]),
    }));
  });

  it('does not hang when service worker registration never becomes ready', async () => {
    vi.useFakeTimers();
    const Notification = mockBrowser('granted', new Promise(() => {}));
    const result = sendPrayerNotification(payload);
    await vi.advanceTimersByTimeAsync(2001);
    expect(await result).toBe(true);
    expect(Notification).toHaveBeenCalledOnce();
  });
});
