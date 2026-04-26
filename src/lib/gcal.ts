/**
 * Google Calendar 一鍵新增（lazy load gapi + Google Identity Services）。
 *
 * 啟用方式：
 *   1. https://console.cloud.google.com/ 建一個 OAuth 2.0 Client ID（Web）
 *      授權的來源（Origins）：https://your-domain.tw
 *   2. .env.local 加：VITE_GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
 *   3. 啟用 Google Calendar API
 *
 * 流程：
 *   - getAccessToken() 第一次呼叫會觸發 GIS popup
 *   - addEvent(event, token) 直接 PUT 到 calendar v3 events.insert
 *
 * 注意：未設 client ID 時 throw — 由 caller 處理（fallback 到 .ics 下載）。
 */

import type { Event } from '../types/event';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
const SCOPES = 'https://www.googleapis.com/auth/calendar.events';

interface GISTokenResponse {
  access_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
}

interface GISTokenClient {
  callback: (resp: GISTokenResponse) => void;
  requestAccessToken: () => void;
}

interface GoogleNamespace {
  accounts: {
    oauth2: {
      initTokenClient: (cfg: {
        client_id: string;
        scope: string;
        callback: (resp: GISTokenResponse) => void;
      }) => GISTokenClient;
    };
  };
}

let tokenClient: GISTokenClient | null = null;
let gisLoaded: Promise<void> | null = null;

function loadGisScript(): Promise<void> {
  if (gisLoaded) return gisLoaded;
  gisLoaded = new Promise((resolve, reject) => {
    if ((window as unknown as { google?: unknown }).google) return resolve();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('failed to load Google Identity Services'));
    document.head.appendChild(s);
  });
  return gisLoaded;
}

export function isGoogleCalendarAvailable(): boolean {
  return typeof CLIENT_ID === 'string' && CLIENT_ID.length > 0;
}

export async function getAccessToken(): Promise<string> {
  if (!CLIENT_ID) {
    throw new Error('Google Calendar 未設定 — 請在 .env.local 加 VITE_GOOGLE_CLIENT_ID');
  }
  await loadGisScript();
  const google = (window as unknown as { google: GoogleNamespace }).google;
  return new Promise((resolve, reject) => {
    if (!tokenClient) {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: () => {},
      });
    }
    tokenClient.callback = (resp) => {
      if ('access_token' in resp) resolve(resp.access_token);
      else reject(new Error('OAuth canceled'));
    };
    tokenClient.requestAccessToken();
  });
}

export async function addEventToGoogleCalendar(e: Event): Promise<void> {
  const token = await getAccessToken();
  const body = {
    summary: e.title,
    description: e.description ?? '',
    location: `${e.venue.name ? e.venue.name + ', ' : ''}${e.venue.address}`.trim(),
    start: { dateTime: e.startDate, timeZone: 'Asia/Taipei' },
    end: { dateTime: e.endDate, timeZone: 'Asia/Taipei' },
    source: e.officialUrl
      ? { title: '官方頁', url: e.officialUrl }
      : undefined,
  };
  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    },
  );
  if (!res.ok) {
    throw new Error(`Google Calendar API ${res.status}: ${await res.text()}`);
  }
}
