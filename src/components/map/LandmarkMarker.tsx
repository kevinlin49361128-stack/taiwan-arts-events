import { useMemo } from 'react';
import L from 'leaflet';
import { Marker, Popup, Tooltip } from 'react-leaflet';
import { useTranslation } from 'react-i18next';
import type { Landmark } from '../../data/landmarks';
import { LANDMARK_TYPE_DEFS } from '../../data/landmarks';
import { appleMapsUrl, googleMapsUrl } from '../../lib/maps';
import './LandmarkMarker.css';

function buildIcon(landmark: Landmark): L.DivIcon {
  const def = LANDMARK_TYPE_DEFS[landmark.type];
  const html = `
    <span class="landmark-marker landmark-marker--${landmark.type}" style="--landmark-color:${def.color}">
      <span class="landmark-marker__dot" aria-hidden="true">${def.icon}</span>
    </span>
  `;
  return L.divIcon({
    html,
    className: 'landmark-marker-wrapper',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11],
  });
}

interface Props {
  landmark: Landmark;
}

export function LandmarkMarker({ landmark }: Props) {
  const { i18n } = useTranslation();
  const useEn = i18n.language === 'en';
  const def = LANDMARK_TYPE_DEFS[landmark.type];
  const name = useEn ? landmark.nameEn : landmark.nameZh;
  const typeName = useEn ? def.nameEn : def.nameZh;
  const icon = useMemo(() => buildIcon(landmark), [landmark.id]);

  return (
    <Marker position={landmark.position} icon={icon}>
      <Tooltip direction="top" offset={[0, -10]} opacity={1} className="landmark-tooltip-wrapper">
        <span className="landmark-tooltip">
          <strong>{name}</strong>
          <span className="landmark-tooltip__type" style={{ color: def.color }}>
            {def.icon} {typeName}
          </span>
        </span>
      </Tooltip>
      <Popup maxWidth={280}>
        <div className="landmark-popup">
          <div className="landmark-popup__type" style={{ color: def.color }}>
            {def.icon} {typeName}
          </div>
          <h3 className="landmark-popup__name">{name}</h3>
          {landmark.address && (
            <div className="landmark-popup__address">{landmark.address}</div>
          )}
          <div className="landmark-popup__actions">
            <a
              className="event-popup__action"
              href={googleMapsUrl({
                lat: landmark.position[0],
                lng: landmark.position[1],
                address: landmark.address,
                name: landmark.nameZh,
              })}
              target="_blank"
              rel="noopener noreferrer"
            >
              📍 Google
            </a>
            <a
              className="event-popup__action"
              href={appleMapsUrl({
                lat: landmark.position[0],
                lng: landmark.position[1],
                address: landmark.address,
                name: landmark.nameZh,
              })}
              target="_blank"
              rel="noopener noreferrer"
            >
              🍎 Apple
            </a>
            {landmark.url && (
              <a
                className="event-popup__action"
                href={landmark.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                🌐 官方頁
              </a>
            )}
          </div>
        </div>
      </Popup>
    </Marker>
  );
}
