import { useEffect, useState } from 'react';
import { GeoJSON } from 'react-leaflet';
import type { Feature, FeatureCollection } from 'geojson';
import { CITIES } from '../../data/cities';
import { useFilters } from '../../store/filters';

/** g0v GeoJSON 用「台」非「臺」，且桃園仍叫縣。本地 cities.ts 用「臺」+桃園市。 */
function geoJsonNameFor(cityCode: string): string {
  const c = CITIES[cityCode as keyof typeof CITIES];
  if (!c) return '';
  // 臺 → 台
  let n = c.nameZh.replace(/^臺/, '台');
  // 桃園市 → 桃園縣（GeoJSON 舊版）
  if (n === '桃園市') n = '桃園縣';
  return n;
}

let cached: FeatureCollection | null = null;

async function loadGeoJson(): Promise<FeatureCollection> {
  if (cached) return cached;
  const res = await fetch('/geo/taiwan-counties.geojson');
  cached = await res.json();
  return cached!;
}

export function CityBoundary() {
  const city = useFilters((s) => s.city);
  const [feature, setFeature] = useState<Feature | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadGeoJson().then((fc) => {
      if (cancelled) return;
      const target = geoJsonNameFor(city);
      const f = fc.features.find(
        (x) => x.properties && (x.properties as Record<string, string>).COUNTYNAME === target,
      );
      setFeature(f ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [city]);

  // 註：viewport 由 CityFlyer 控制（用 cities.ts 預設的 center+zoom），
  // CityBoundary 只負責畫邊界。早期版本用 fitBounds 結果有些縣市過 zoom + 動畫衝突。

  if (!feature) return null;

  return (
    <GeoJSON
      key={city}
      data={feature}
      style={{
        color: '#C9A062',
        weight: 1.5,
        opacity: 0.6,
        fillColor: '#C9A062',
        fillOpacity: 0.04,
        dashArray: '4 4',
      }}
      interactive={false}
    />
  );
}
