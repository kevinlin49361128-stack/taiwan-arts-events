import { useTranslation } from 'react-i18next';
import type { Event } from '../../types/event';
import { CATEGORIES } from '../../data/categories';
import { useFavorites } from '../../store/favorites';
import { useEventDetail } from '../../store/eventDetail';
import { appleMapsUrl, googleMapsUrl } from '../../lib/maps';
import {
  cancelEventReminder,
  requestNotificationPermission,
  scheduleEventReminder,
} from '../../lib/notifications';
import './EventCard.css';

function formatDate(e: Event): string {
  const startStr = e.startDate.slice(0, 10).replace(/-/g, '/');
  const startTime = e.startDate.slice(11, 16);
  if (!e.isMultiDay) {
    return startTime !== '00:00' ? `${startStr} ${startTime}` : startStr;
  }
  const endStr = e.endDate.slice(0, 10).replace(/-/g, '/');
  return `${startStr} – ${endStr}`;
}

interface Props {
  event: Event;
  onAddToCalendar?: (e: Event) => void;
  onLocate?: (e: Event) => void;
}

export function EventCard({ event: e, onAddToCalendar, onLocate }: Props) {
  const { t } = useTranslation();
  const cat = CATEGORIES[e.category];
  const catName = t(`category.${e.category}`);
  const isFav = useFavorites((s) => s.ids.includes(e.id));
  const toggleFav = useFavorites((s) => s.toggle);
  const openDetail = useEventDetail((s) => s.open);
  const hasCoords = e.venue.lat != null && e.venue.lng != null;

  return (
    <article
      className="event-card"
      style={{ borderLeftColor: cat.color }}
    >
      {e.imageUrl && (
        <button
          type="button"
          className="event-card__image"
          onClick={() => openDetail(e)}
          title="顯示詳細資訊"
        >
          <img src={e.imageUrl} alt="" loading="lazy" />
        </button>
      )}

      <div className="event-card__body">
        <div className="event-card__header">
          <span className="event-card__cat" style={{ color: cat.color }}>
            <span aria-hidden>{cat.icon}</span> {catName}
          </span>
          <button
            type="button"
            className={'event-card__fav' + (isFav ? ' event-card__fav--active' : '')}
            onClick={async () => {
              if (!isFav) {
                // 第一次收藏時順帶問通知權限（不阻塞收藏動作）
                const ok = await requestNotificationPermission();
                if (ok) scheduleEventReminder(e);
              } else {
                cancelEventReminder(e.id);
              }
              toggleFav(e.id);
            }}
            aria-label={isFav ? t('card.favorite_remove') : t('card.favorite_add')}
            title={isFav ? t('card.favorite_remove') : t('card.favorite_add')}
          >
            {isFav ? '★' : '☆'}
          </button>
        </div>

        <h3
          className="event-card__title event-card__title--clickable"
          onClick={() => openDetail(e)}
          title={t('card.show_details')}
        >
          {e.title}
        </h3>
        <div className="event-card__date">{formatDate(e)}</div>

        {e.venue.name && (
          <button
            type="button"
            className="event-card__venue"
            onClick={() => onLocate?.(e)}
            disabled={!hasCoords}
            title={hasCoords ? t('card.locate_on_map') : t('card.no_coords')}
          >
            <span aria-hidden>📍</span> {e.venue.name}
          </button>
        )}

        <div className="event-card__actions">
          {onAddToCalendar && (
            <button
              type="button"
              className="event-card__action event-card__action--primary"
              onClick={() => onAddToCalendar(e)}
            >
              ➕ {t('card.add_to_calendar')}
            </button>
          )}
          {(hasCoords || e.venue.address) && (
            <a
              className="event-card__action"
              href={googleMapsUrl({
                lat: e.venue.lat,
                lng: e.venue.lng,
                address: e.venue.address,
                name: e.venue.name,
              })}
              target="_blank"
              rel="noopener noreferrer"
            >
              📍
            </a>
          )}
          {(hasCoords || e.venue.address) && (
            <a
              className="event-card__action"
              href={appleMapsUrl({
                lat: e.venue.lat,
                lng: e.venue.lng,
                address: e.venue.address,
                name: e.venue.name,
              })}
              target="_blank"
              rel="noopener noreferrer"
            >
              🍎
            </a>
          )}
          {e.ticketUrl && (
            <a
              className="event-card__action"
              href={e.ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="購票"
            >
              🎫
            </a>
          )}
          {e.officialUrl && (
            <a
              className="event-card__action"
              href={e.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="官方頁"
            >
              🌐
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
