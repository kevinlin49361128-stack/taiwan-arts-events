import type { VenueGroup } from '../../hooks/useVenueGroups';
import type { Event } from '../../types/event';
import { CATEGORIES } from '../../data/categories';
import { useEventDetail } from '../../store/eventDetail';
import { appleMapsUrl, googleMapsUrl } from '../../lib/maps';
import './EventPopup.css';
import './VenuePopup.css';

function formatRow(e: Event): string {
  const startStr = e.startDate.slice(0, 10).replace(/-/g, '/');
  const startTime = e.startDate.slice(11, 16);
  if (!e.isMultiDay) {
    return startTime !== '00:00' ? `${startStr} ${startTime}` : startStr;
  }
  const endStr = e.endDate.slice(0, 10).replace(/-/g, '/');
  return `${startStr}–${endStr.slice(5)}`;
}

interface Props {
  group: VenueGroup;
  onAddToCalendar?: (e: Event) => void;
}

export function VenuePopup({ group, onAddToCalendar }: Props) {
  const openDetail = useEventDetail((s) => s.open);
  const sortedEvents = [...group.events].sort((a, b) =>
    a.startDate.localeCompare(b.startDate),
  );

  return (
    <div className="venue-popup">
      <div className="venue-popup__header">
        <div className="venue-popup__title">
          <strong>{group.venueName}</strong>
          <span className="venue-popup__count">{group.events.length} 場</span>
        </div>
        {group.address && (
          <div className="venue-popup__address">{group.address}</div>
        )}
        <div className="venue-popup__actions">
          <a
            className="event-popup__action"
            href={googleMapsUrl({
              lat: group.lat,
              lng: group.lng,
              address: group.address,
              name: group.venueName,
            })}
            target="_blank"
            rel="noopener noreferrer"
          >
            📍 Google
          </a>
          <a
            className="event-popup__action"
            href={appleMapsUrl({
              lat: group.lat,
              lng: group.lng,
              address: group.address,
              name: group.venueName,
            })}
            target="_blank"
            rel="noopener noreferrer"
          >
            🍎 Apple
          </a>
        </div>
      </div>

      <ul className="venue-popup__events">
        {sortedEvents.map((e) => {
          const cat = CATEGORIES[e.category];
          return (
            <li key={e.id} className="venue-popup__event">
              <div className="venue-popup__event-meta">
                <span
                  className="venue-popup__event-cat"
                  style={{ color: cat.color }}
                  title={cat.nameZh}
                >
                  {cat.icon}
                </span>
                <span className="venue-popup__event-date">{formatRow(e)}</span>
              </div>
              <button
                type="button"
                className="venue-popup__event-title"
                onClick={() => openDetail(e)}
                title="顯示詳細資訊"
              >
                {e.title}
              </button>
              <div className="venue-popup__event-actions">
                {onAddToCalendar && (
                  <button
                    type="button"
                    className="event-popup__action event-popup__action--primary"
                    onClick={() => onAddToCalendar(e)}
                  >
                    ➕
                  </button>
                )}
                {e.ticketUrl && (
                  <a
                    className="event-popup__action"
                    href={e.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    🎫
                  </a>
                )}
                {e.officialUrl && (
                  <a
                    className="event-popup__action"
                    href={e.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    🌐
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
