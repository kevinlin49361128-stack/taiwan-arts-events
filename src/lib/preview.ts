/**
 * Spotify / YouTube / Apple Music 搜尋連結 — 給音樂活動「試聽」用。
 * 不嵌入播放器（避免追蹤），只開分頁到該服務的搜尋頁。
 */

export function spotifySearchUrl(query: string): string {
  return `https://open.spotify.com/search/${encodeURIComponent(query)}`;
}

export function youtubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function appleMusicSearchUrl(query: string): string {
  return `https://music.apple.com/search?term=${encodeURIComponent(query)}`;
}
