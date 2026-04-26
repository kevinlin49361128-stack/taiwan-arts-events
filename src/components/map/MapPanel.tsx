import { useEffect } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import { CITIES, DEFAULT_CITY } from '../../data/cities';
import { useFilters } from '../../store/filters';
import { useTranslation } from 'react-i18next';
import { useEvents } from '../../hooks/useEvents';
import { useVenueGroups } from '../../hooks/useVenueGroups';
import { useCalendarExport } from '../../store/calendarExport';
import { useTheme } from '../../store/theme';
import { THEMES, tileUrlForLang, tileAttributionForLang } from '../../themes/tokens';
import { landmarksForCity } from '../../data/landmarks';
import { CityBoundary } from './CityBoundary';
import { CitySelector } from './CitySelector';
import { SearchBox } from './SearchBox';
import { VenueMarker } from './VenueMarker';
import { LandmarkMarker } from './LandmarkMarker';
import './MapPanel.css';

/* Tile URL/attribution/filter 由 theme 動態提供，見 themes/tokens.ts */

/** 監聽 store 中的 city 變化並 flyTo */
function CityFlyer() {
  const map = useMap();
  const city = useFilters((s) => s.city);

  useEffect(() => {
    const c = CITIES[city];
    map.flyTo(c.center, c.zoom, { duration: 1.2 });
  }, [city, map]);

  return null;
}

/** 監聽 focusLocation（從側欄某活動點地址觸發）→ 飛到該座標並 zoom in */
function FocusFlyer() {
  const map = useMap();
  const focusLocation = useFilters((s) => s.focusLocation);

  useEffect(() => {
    if (!focusLocation) return;
    map.flyTo([focusLocation.lat, focusLocation.lng], 16, { duration: 0.8 });
  }, [focusLocation, map]);

  return null;
}

/** 自訂 cluster 圖示 — 配合 Concert Hall 主題 */
function buildClusterIcon(cluster: { getChildCount(): number }): L.DivIcon {
  const count = cluster.getChildCount();
  const size = count >= 100 ? 56 : count >= 30 ? 48 : count >= 10 ? 42 : 36;
  return L.divIcon({
    html: `<div class="map-cluster" style="width:${size}px;height:${size}px"><span>${count}</span></div>`,
    className: 'map-cluster-wrapper',
    iconSize: [size, size],
  });
}

/** Toolbar toggle：顯示/隱藏場館地標 */
function LandmarksToggle() {
  const { t } = useTranslation();
  const show = useFilters((s) => s.showLandmarks);
  const toggle = useFilters((s) => s.toggleLandmarks);
  return (
    <button
      type="button"
      className={'landmarks-toggle' + (show ? ' landmarks-toggle--active' : '')}
      onClick={toggle}
      aria-pressed={show}
      title={t('toolbar.landmarks_toggle')}
    >
      🏛 {t('toolbar.landmarks')}
    </button>
  );
}

/** 渲染當前縣市的常設場館地標（與活動 marker 視覺區分） */
function Landmarks() {
  const city = useFilters((s) => s.city);
  const show = useFilters((s) => s.showLandmarks);
  if (!show) return null;
  const list = landmarksForCity(city);
  return (
    <>
      {list.map((l) => (
        <LandmarkMarker key={l.id} landmark={l} />
      ))}
    </>
  );
}

/** 渲染所有 venue groups（同 venue 多場聚合成一個 marker，附近 markers 再聚成 cluster） */
function EventMarkers() {
  const { events } = useEvents();
  const groups = useVenueGroups(events);
  const requestExport = useCalendarExport((s) => s.request);

  return (
    <MarkerClusterGroup
      chunkedLoading
      maxClusterRadius={60}
      showCoverageOnHover={false}
      iconCreateFunction={buildClusterIcon}
      spiderfyOnMaxZoom
    >
      {groups.map((g) => (
        <VenueMarker key={g.key} group={g} onAddToCalendar={requestExport} />
      ))}
    </MarkerClusterGroup>
  );
}

export function MapPanel() {
  const initial = CITIES[DEFAULT_CITY];
  const themeId = useTheme((s) => s.theme);
  const theme = THEMES[themeId];
  const { i18n } = useTranslation();
  const tileUrl = tileUrlForLang(theme, i18n.language);
  const tileAttribution = tileAttributionForLang(theme, i18n.language);

  return (
    <div className="map-panel" style={{ ['--map-filter' as string]: theme.mapFilter }}>
      <MapContainer
        center={initial.center}
        zoom={initial.zoom}
        zoomControl={false}
        className="map-panel__map"
      >
        <TileLayer
          key={`${themeId}:${tileUrl}` /* theme/lang 變更時重 mount */}
          attribution={tileAttribution}
          url={tileUrl}
        />
        <CityFlyer />
        <FocusFlyer />
        <CityBoundary />
        <Landmarks />
        <EventMarkers />
      </MapContainer>

      <div className="map-panel__toolbar">
        <CitySelector />
        <SearchBox />
        <LandmarksToggle />
      </div>
    </div>
  );
}
