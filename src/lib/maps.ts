/** 生成第三方地圖連結。座標優先，無座標時退回地址。 */

export function googleMapsUrl(opts: {
  lat?: number | null;
  lng?: number | null;
  address?: string;
  name?: string;
}): string {
  const { lat, lng, address, name } = opts;
  if (typeof lat === 'number' && typeof lng === 'number') {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  const q = encodeURIComponent(name ? `${name} ${address ?? ''}` : address ?? '');
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function appleMapsUrl(opts: {
  lat?: number | null;
  lng?: number | null;
  address?: string;
  name?: string;
}): string {
  const { lat, lng, address, name } = opts;
  const params = new URLSearchParams();
  if (typeof lat === 'number' && typeof lng === 'number') {
    params.set('ll', `${lat},${lng}`);
  }
  if (address || name) {
    params.set('q', name ? `${name} ${address ?? ''}`.trim() : (address ?? ''));
  }
  return `https://maps.apple.com/?${params.toString()}`;
}
