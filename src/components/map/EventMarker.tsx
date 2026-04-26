import { useMemo } from 'react';
import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';
import type { Event } from '../../types/event';
import { CATEGORIES } from '../../data/categories';
import { EventPopup } from './EventPopup';
import './EventMarker.css';

/**
 * 用 divIcon 自訂 marker — 可吃 CSS 變數，未來主題切換 marker 形狀只改 CSS。
 * Phase 1.4: 圓點；Phase 3 主題系統會依 theme 切形狀（水滴 / 八角 / 幾何）。
 */
function buildIcon(event: Event): L.DivIcon {
  const cat = CATEGORIES[event.category];
  const html = `
    <span class="event-marker event-marker--${event.category}" style="--marker-color:${cat.color}">
      <span class="event-marker__dot" aria-hidden="true">${cat.icon}</span>
    </span>
  `;
  return L.divIcon({
    html,
    className: 'event-marker-wrapper',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

interface Props {
  event: Event;
  onAddToCalendar?: (e: Event) => void;
}

export function EventMarker({ event, onAddToCalendar }: Props) {
  // 缺座標的事件不渲染
  const lat = event.venue.lat;
  const lng = event.venue.lng;
  if (lat == null || lng == null) return null;

  const icon = useMemo(() => buildIcon(event), [event.category, event.id]);

  return (
    <Marker position={[lat, lng]} icon={icon}>
      <Popup>
        <EventPopup event={event} onAddToCalendar={onAddToCalendar} />
      </Popup>
    </Marker>
  );
}
