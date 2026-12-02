import { CalendarDays, ClipboardCheck, History, Settings2, type LucideIcon } from 'lucide-react';
import { arabicDigits } from './ArabicTime';

export type AppTab = 'today' | 'schedule' | 'history' | 'settings';

interface BottomNavProps {
  activeTab: AppTab;
  pendingCount: number;
  onSelectTab: (tab: AppTab) => void;
}

export function BottomNav({ activeTab, pendingCount, onSelectTab }: BottomNavProps) {
  const items: Array<{ id: AppTab; label: string; icon: LucideIcon; badge?: number }> = [
    { id: 'today', label: 'اليوم', icon: ClipboardCheck, badge: pendingCount > 0 ? pendingCount : undefined },
    { id: 'schedule', label: 'المواقيت', icon: CalendarDays },
    { id: 'history', label: 'السجل', icon: History },
    { id: 'settings', label: 'الإعدادات', icon: Settings2 },
  ];

  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="salati-nav fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl"
      style={{
        backgroundColor: 'var(--nav-bg)',
        paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
      }}
    >
      <div className="salati-nav-inner">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="salati-nav-item"
            >
              <div className="relative">
                <Icon size={21} strokeWidth={1.75} aria-hidden="true" />
                {item.badge !== undefined && (
                  <span className="salati-nav-badge" aria-hidden="true">
                    {arabicDigits(item.badge)}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
