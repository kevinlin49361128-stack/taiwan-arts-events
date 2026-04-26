import { useMemo } from 'react';
import L from 'leaflet';
import { Marker, Popup, Tooltip } from 'react-leaflet';
import type { VenueGroup } from '../../hooks/useVenueGroups';
import { CATEGORIES } from '../../data/categories';
import { EventPopup } from './EventPopup';
import { VenuePopup } from './VenuePopup';
import './EventMarker.css';

function buildIcon(group: VenueGroup): L.DivIcon {
  const cat = group.category === 'mixed' ? null : CATEGORIES[group.category];
  const color = cat ? cat.color : 'var(--accent)';
  const icon = cat ? cat.icon : '⊕';
  const count = group.events.length;
  const sizeClass = count >= 10 ? 'event-marker--lg' : count >= 3 ? 'event-marker--md' : '';
  const liveClass = group.hasLiveEvent ? ' event-marker--live' : '';
  const html = `
    <span class="event-marker ${sizeClass}${liveClass}" style="--marker-color:${color}">
      <span class="event-marker__dot" aria-hidden="true">${icon}</span>
      ${count > 1 ? `<span class="event-marker__badge">${count}</span>` : ''}
      ${group.hasLiveEvent ? '<span class="event-marker__pulse" aria-hidden="true"></span>' : ''}
    </span>
  `;
  const size = count >= 10 ? 36 : count >= 3 ? 32 : 28;
  return L.divIcon({
    html,
    className: 'event-marker-wrapper',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

/** Hover tooltip 的內容 — 場館名 + 場次數 + 最近 3 個活動標題 */
function buildTooltipHtml(group: VenueGroup): string {
  const sorted = [...group.events]
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 3);
  const items = sorted
    .map((e) => `<li>${escapeHtml(e.title)}</li>`)
    .join('');
  const more = group.events.length > 3 ? `<div class="vt__more">+${group.events.length - 3} 場</div>` : '';
  return `
    <div class="venue-tooltip">
      <strong>${escapeHtml(group.venueName)}</strong>
      <span class="vt__count">${group.events.length} 場</span>
      <ul>${items}</ul>
      ${more}
    </div>
  `;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c] ?? c));
}

interface Props {
  group: VenueGroup;
  onAddToCalendar?: (e: VenueGroup['events'][number]) => void;
}

export function VenueMarker({ group, onAddToCalendar }: Props) {
  const icon = useMemo(
    () => buildIcon(group),
    [group.key, group.category, group.events.length],
  );

  const tooltipHtml = useMemo(() => buildTooltipHtml(group), [group]);

  return (
    <Marker position={[group.lat, group.lng]} icon={icon}>
      <Tooltip
        direction="top"
        offset={[0, -12]}
        opacity={1}
        className="venue-tooltip-wrapper"
      >
        <span dangerouslySetInnerHTML={{ __html: tooltipHtml }} />
      </Tooltip>
      <Popup maxWidth={360}>
        {group.events.length === 1 ? (
          <EventPopup event={group.events[0]} onAddToCalendar={onAddToCalendar} />
        ) : (
          <VenuePopup group={group} onAddToCalendar={onAddToCalendar} />
        )}
      </Popup>
    </Marker>
  );
}
