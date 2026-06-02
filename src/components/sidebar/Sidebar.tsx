import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEvents } from '../../hooks/useEvents';
import { useFilters } from '../../store/filters';
import { useCalendarExport } from '../../store/calendarExport';
import { allAdapterAttributions } from '../../data/adapters/registry';
import type { Event } from '../../types/event';
import { CategoryFilter } from './CategoryFilter';
import { MonthCalendar } from './MonthCalendar';
import { EventList } from './EventList';
import { FavoritesList } from './FavoritesList';
import { TabBar, type SidebarTab } from './TabBar';
import { DateRangeChips } from './DateRangeChips';
import { YearHeatmap } from './YearHeatmap';
import { ThemeSwitcher } from '../common/ThemeSwitcher';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { useLegalDialog } from '../common/LegalDialog';
import './Sidebar.css';

interface SidebarProps {
  onOpenMap?: () => void;
}

export function Sidebar({ onOpenMap }: SidebarProps) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<SidebarTab>('calendar');
  const { events, allFetched, isLoading, isFetching, error, pendingGeocodes } =
    useEvents();
  const focusOn = useFilters((s) => s.focusOn);
  const requestExport = useCalendarExport((s) => s.request);
  const openLegal = useLegalDialog((s) => s.open);

  const handleAddToCalendar = (e: Event) => requestExport(e);

  const handleLocate = (e: Event) => {
    if (e.venue.lat != null && e.venue.lng != null) {
      focusOn(e.venue.lat, e.venue.lng);
      onOpenMap?.(); // 定位時自動打開地圖
    }
  };

  return (
    <div className="sidebar">
      <header className="sidebar__header">
        <h2 className="sidebar__title">{t('app.title')}</h2>
        <div className="sidebar__header-tools">
          {/* 手機版地圖按鈕 */}
          {onOpenMap && (
            <button
              className="sidebar__map-btn"
              onClick={onOpenMap}
              aria-label="開啟地圖"
              title="地圖"
            >
              🗺
            </button>
          )}
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
      </header>

      <TabBar active={tab} onChange={setTab} />
      <CategoryFilter />

      <div className="sidebar__body">
        {error ? (
          <div className="sidebar__state sidebar__state--error">
            <div className="sidebar__state-icon">⚠</div>
            <div className="sidebar__state-title">{t('status.error_title')}</div>
            <div className="sidebar__state-msg">
              {(error as Error).message || t('status.error_msg')}
            </div>
          </div>
        ) : tab === 'calendar' ? (
          <>
            <DateRangeChips />
            <MonthCalendar />
            <YearHeatmap />
            <EventList
              onAddToCalendar={handleAddToCalendar}
              onLocate={handleLocate}
            />
          </>
        ) : (
          <FavoritesList />
        )}

        {/* Footer 跟著內容捲動 */}
        <footer className="sidebar__footer">
          <div className="sidebar__footer-stats">
            {isLoading ? (
              <span>{t('status.loading')}</span>
            ) : (
              <>
                <span>
                  {t('status.month_count', { count: events.length, total: allFetched.length })}
                </span>
                {isFetching && <span style={{ opacity: 0.6 }}> {t('status.fetching')}</span>}
                {pendingGeocodes > 0 && (
                  <span style={{ marginLeft: '0.5em', opacity: 0.7 }}>
                    · {t('status.geocoding', { count: pendingGeocodes })}
                  </span>
                )}
              </>
            )}
          </div>
          <div className="sidebar__footer-attribution">
            {t('status.sources')}
            {allAdapterAttributions().map((a, i) => (
              <span key={a.url}>
                {i > 0 && ' · '}
                <a href={a.url} target="_blank" rel="noopener noreferrer">
                  {a.name}
                </a>
              </span>
            ))}
          </div>
          <div className="sidebar__footer-legal">
            <button
              type="button"
              className="sidebar__footer-link"
              onClick={() => openLegal('privacy')}
            >
              {t('legal.privacy')}
            </button>
            {' · '}
            <button
              type="button"
              className="sidebar__footer-link"
              onClick={() => openLegal('terms')}
            >
              {t('legal.terms')}
            </button>
            {' · '}
            <span className="sidebar__footer-no-tracking">{t('legal.no_tracking')}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
