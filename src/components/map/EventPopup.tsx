import type { Event } from '../../types/event';
import { CATEGORIES } from '../../data/categories';
import { useEventDetail } from '../../store/eventDetail';
import { appleMapsUrl, googleMapsUrl } from '../../lib/maps';
import './EventPopup.css';

function formatDateRange(e: Event): string {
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
}

export function EventPopup({ event: e, onAddToCalendar }: Props) {
  const cat = CATEGORIES[e.category];
  const openDetail = useEventDetail((s) => s.open);
  const hasCoords = e.venue.lat != null && e.venue.lng != null;
  const hasAddress = !!e.venue.address;

  return (
    <div className="event-popup">
      {e.imageUrl && (
        <div className="event-popup__image">
          <img src={e.imageUrl} alt={e.title} loading="lazy" />
        </div>
      )}
      <div className="event-popup__body">
        <div className="event-popup__cat" style={{ color: cat.color }}>
          <span className="event-popup__cat-icon">{cat.icon}</span>
          {cat.nameZh}
        </div>
        <h3
          className="event-popup__title event-popup__title--clickable"
          onClick={() => openDetail(e)}
          title="顯示詳細資訊"
        >
          {e.title}
        </h3>
        <div className="event-popup__date">{formatDateRange(e)}</div>
        {e.venue.name && (
          <div className="event-popup__venue">
            <strong>{e.venue.name}</strong>
            {e.venue.geocoded && (
              <span className="event-popup__geocoded" title="座標來自 OpenStreetMap 自動補位">
                ✓ 補位
              </span>
            )}
          </div>
        )}
        {e.venue.address && (
          <div className="event-popup__address">{e.venue.address}</div>
        )}

        <div className="event-popup__actions">
          {onAddToCalendar && (
            <button
              type="button"
              className="event-popup__action event-popup__action--primary"
              onClick={() => onAddToCalendar(e)}
            >
              ➕ 加入行事曆
            </button>
          )}
          {(hasCoords || hasAddress) && (
            <a
              className="event-popup__action"
              href={googleMapsUrl({
                lat: e.venue.lat,
                lng: e.venue.lng,
                address: e.venue.address,
                name: e.venue.name,
              })}
              target="_blank"
              rel="noopener noreferrer"
            >
              📍 Google
            </a>
          )}
          {(hasCoords || hasAddress) && (
            <a
              className="event-popup__action"
              href={appleMapsUrl({
                lat: e.venue.lat,
                lng: e.venue.lng,
                address: e.venue.address,
                name: e.venue.name,
              })}
              target="_blank"
              rel="noopener noreferrer"
            >
              🍎 Apple
            </a>
          )}
          {e.ticketUrl && (
            <a
              className="event-popup__action"
              href={e.ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              🎫 購票
            </a>
          )}
          {e.officialUrl && (
            <a
              className="event-popup__action"
              href={e.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              🌐 官方頁
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
