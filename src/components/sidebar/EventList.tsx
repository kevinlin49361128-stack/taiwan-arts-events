import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useTranslation } from 'react-i18next';
import { useFilters } from '../../store/filters';
import { useEvents } from '../../hooks/useEvents';
import { useDayEvents, isoDate } from '../../hooks/useDayEvents';
import type { Event } from '../../types/event';
import { EventCard } from './EventCard';
import './EventList.css';

interface Props {
  onAddToCalendar?: (e: Event) => void;
  onLocate?: (e: Event) => void;
}

export function EventList({ onAddToCalendar, onLocate }: Props) {
  const { t } = useTranslation();
  const { selectedDate, setSelectedDate } = useFilters(
    useShallow((s) => ({
      selectedDate: s.selectedDate,
      setSelectedDate: s.setSelectedDate,
    })),
  );
  const { events } = useEvents();
  const dayMap = useDayEvents(events);

  const visibleEvents = useMemo(() => {
    if (selectedDate) {
      const k = isoDate(selectedDate);
      return dayMap.get(k)?.events ?? [];
    }
    return [...events].sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [selectedDate, dayMap, events]);

  const headerLabel = selectedDate
    ? `${selectedDate.getMonth() + 1}/${selectedDate.getDate()} ${t('list.day_events')}`
    : t('list.month_events');

  return (
    <section className="event-list">
      <div className="event-list__header">
        <h3 className="event-list__title">
          {headerLabel}{' '}
          <span className="event-list__count">{visibleEvents.length}</span>
        </h3>
        {selectedDate && (
          <button
            type="button"
            className="event-list__clear"
            onClick={() => setSelectedDate(null)}
          >
            {t('list.back_to_month')}
          </button>
        )}
      </div>

      {visibleEvents.length === 0 ? (
        <div className="event-list__empty">
          {selectedDate ? t('list.empty_day') : t('list.empty_filter')}
        </div>
      ) : (
        <ul className="event-list__items">
          {visibleEvents.slice(0, 50).map((e) => (
            <li key={e.id}>
              <EventCard
                event={e}
                onAddToCalendar={onAddToCalendar}
                onLocate={onLocate}
              />
            </li>
          ))}
          {visibleEvents.length > 50 && (
            <li className="event-list__more">
              {t('list.overflow', { count: visibleEvents.length - 50 })}
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
