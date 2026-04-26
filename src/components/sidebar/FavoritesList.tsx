import { useTranslation } from 'react-i18next';
import { useFavorites } from '../../store/favorites';
import { useEvents } from '../../hooks/useEvents';
import { useCalendarExport } from '../../store/calendarExport';
import { useFilters } from '../../store/filters';
import { EventCard } from './EventCard';
import type { Event } from '../../types/event';
import './EventList.css';

/**
 * 顯示所有收藏的活動。注意：目前 useEvents 只會回該縣市/類別 fetch 的，
 * 收藏跨縣市/類別的事件需要存完整 Event 才能顯示。MVP 先只顯示本次 session 拉到過的。
 */
export function FavoritesList() {
  const { t } = useTranslation();
  const ids = useFavorites((s) => s.ids);
  const { allFetched } = useEvents();
  const requestExport = useCalendarExport((s) => s.request);
  const focusOn = useFilters((s) => s.focusOn);

  const favEvents = allFetched.filter((e) => ids.includes(e.id));
  const missingCount = ids.length - favEvents.length;

  const handleAdd = (e: Event) => requestExport(e);
  const handleLocate = (e: Event) => {
    if (e.venue.lat != null && e.venue.lng != null) {
      focusOn(e.venue.lat, e.venue.lng);
    }
  };

  if (ids.length === 0) {
    return (
      <div className="event-list">
        <div className="event-list__empty">{t('list.favorites_empty')}</div>
      </div>
    );
  }

  return (
    <section className="event-list">
      <div className="event-list__header">
        <h3 className="event-list__title">
          {t('tab.favorites')} <span className="event-list__count">{ids.length}</span>
        </h3>
      </div>

      {favEvents.length === 0 ? (
        <div className="event-list__empty">{t('list.favorites_filtered_out')}</div>
      ) : (
        <ul className="event-list__items">
          {favEvents.map((e) => (
            <li key={e.id}>
              <EventCard event={e} onAddToCalendar={handleAdd} onLocate={handleLocate} />
            </li>
          ))}
          {missingCount > 0 && (
            <li className="event-list__more">
              {t('list.favorites_overflow', { count: missingCount })}
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
