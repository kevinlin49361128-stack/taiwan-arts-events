import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEventDetail } from '../../store/eventDetail';
import { useFavorites } from '../../store/favorites';
import { useCalendarExport } from '../../store/calendarExport';
import { useFilters } from '../../store/filters';
import { CATEGORIES } from '../../data/categories';
import { CITIES } from '../../data/cities';
import { appleMapsUrl, googleMapsUrl } from '../../lib/maps';
import {
  extractOpentixId,
  isOpentixEnabled,
  lookupCached as lookupOpentix,
  requestEnrichment as requestOpentixEnrichment,
  subscribeOpentix,
  getOpentixVersion,
} from '../../data/opentix';
import { spotifySearchUrl, youtubeSearchUrl } from '../../lib/preview';
import { WikiHover } from './WikiHover';
import './EventDetailDialog.css';

function formatDate(iso: string): string {
  const date = iso.slice(0, 10).replace(/-/g, '/');
  const time = iso.slice(11, 16);
  return time !== '00:00' ? `${date} ${time}` : date;
}

function formatDateRange(startIso: string, endIso: string, multiDay: boolean): string {
  if (!multiDay) return formatDate(startIso);
  const start = startIso.slice(0, 10).replace(/-/g, '/');
  const end = endIso.slice(0, 10).replace(/-/g, '/');
  return `${start} – ${end}`;
}

export function EventDetailDialog() {
  const { t, i18n } = useTranslation();
  const event = useEventDetail((s) => s.event);
  const close = useEventDetail((s) => s.close);
  const isFav = useFavorites((s) => (event ? s.ids.includes(event.id) : false));
  const toggleFav = useFavorites((s) => s.toggle);
  const requestExport = useCalendarExport((s) => s.request);
  const focusOn = useFilters((s) => s.focusOn);

  // OPENTIX enrichment（lazy）
  const [opentixVersion, setOpentixVersion] = useState(0);
  useEffect(() => subscribeOpentix(() => setOpentixVersion((v) => v + 1)), []);

  const opentixId = extractOpentixId(event?.officialUrl) || extractOpentixId(event?.ticketUrl);
  useEffect(() => {
    if (event && opentixId && isOpentixEnabled()) {
      requestOpentixEnrichment(opentixId);
    }
  }, [event, opentixId]);

  useEffect(() => {
    if (!event) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [event, close]);

  const [shareLabel, setShareLabel] = useState<string | null>(null);
  const shareTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleShare = async () => {
    const url = event?.officialUrl || event?.ticketUrl || window.location.href;
    const text = event
      ? `${event.title} — ${formatDateRange(event.startDate, event.endDate, event.isMultiDay)}${event.venue.name ? ` @ ${event.venue.name}` : ''}`
      : '';
    const shareData = { title: event?.title ?? '', text, url };

    try {
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
        return;
      }
    } catch (e) {
      // 使用者取消分享不算錯誤
      if ((e as DOMException)?.name === 'AbortError') return;
    }

    // Fallback：複製到剪貼簿
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
    } catch {
      // 極少數瀏覽器不支援 clipboard API，靜默失敗
    }
    if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    setShareLabel(t('detail.share_copied'));
    shareTimerRef.current = setTimeout(() => setShareLabel(null), 2000);
  };

  if (!event) return null;

  // 套用 OPENTIX enrichment（若有）
  void opentixVersion;
  void getOpentixVersion;
  const opentix = opentixId ? lookupOpentix(opentixId) : null;
  const enrichedDescription = opentix?.description || event.description;

  // 翻譯連結（語言 != zh 時顯示）
  const lang = i18n.language;
  const translateUrl = (text: string): string => {
    const target = lang === 'ja' ? 'ja' : 'en';
    return `https://translate.google.com/?sl=zh-TW&tl=${target}&op=translate&text=${encodeURIComponent(text)}`;
  };
  const enrichedImage = event.imageUrl || opentix?.image;
  const enrichedMusic = (() => {
    if (!opentix) return event.music;
    return {
      ...event.music,
      performers: opentix.performers ?? event.music?.performers,
      composers: opentix.composers ?? event.music?.composers,
      program: opentix.program ?? event.music?.program,
    };
  })();
  const hasOpentixData = !!opentix && !!(
    opentix.description || opentix.performers?.length || opentix.program?.length || opentix.image
  );

  const cat = CATEGORIES[event.category];
  const catName = t(`category.${event.category}`);
  const cityName = i18n.language === 'en'
    ? CITIES[event.city]?.nameEn
    : CITIES[event.city]?.nameZh;
  const cityZh = cityName ?? '';
  const hasCoords = event.venue.lat != null && event.venue.lng != null;
  const hasGeo = hasCoords || !!event.venue.address;

  return (
    <div
      className="event-detail__backdrop"
      onClick={close}
      role="presentation"
    >
      <article
        className="event-detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="event-detail__close"
          onClick={close}
          aria-label={t('detail.close')}
        >
          ✕
        </button>

        {enrichedImage && (
          <div className="event-detail__hero">
            <img src={enrichedImage} alt="" loading="lazy" />
            {!event.imageUrl && opentix?.image && (
              <span className="event-detail__hero-source">via OPENTIX</span>
            )}
          </div>
        )}

        <div className="event-detail__body">
          <div className="event-detail__top">
            <span className="event-detail__cat" style={{ color: cat.color }}>
              <span aria-hidden>{cat.icon}</span> {catName}
            </span>
            <button
              type="button"
              className={
                'event-detail__fav' +
                (isFav ? ' event-detail__fav--active' : '')
              }
              onClick={() => toggleFav(event.id)}
              aria-label={isFav ? t('card.favorite_remove') : t('card.favorite_add')}
              title={isFav ? t('card.favorite_remove') : t('card.favorite_add')}
            >
              {isFav ? `★ ${t('card.favorite_remove')}` : `☆ ${t('card.favorite_add')}`}
            </button>
          </div>

          <h2 id="event-detail-title" className="event-detail__title">
            {event.title}
            {lang !== 'zh' && (
              <a
                href={translateUrl(event.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="event-detail__translate"
                title={t('detail.original_chinese')}
              >
                🌐 {t('detail.translate')}
              </a>
            )}
          </h2>

          <div className="event-detail__meta">
            <div className="event-detail__meta-row">
              <span className="event-detail__meta-label">{t('detail.time')}</span>
              <span className="event-detail__meta-value">
                {formatDateRange(event.startDate, event.endDate, event.isMultiDay)}
              </span>
            </div>
            {event.venue.name && (
              <div className="event-detail__meta-row">
                <span className="event-detail__meta-label">{t('detail.venue')}</span>
                <span className="event-detail__meta-value">
                  <button
                    type="button"
                    className="event-detail__venue-btn"
                    onClick={() => {
                      if (hasCoords && event.venue.lat != null && event.venue.lng != null) {
                        focusOn(event.venue.lat, event.venue.lng);
                        close();
                      }
                    }}
                    disabled={!hasCoords}
                    title={hasCoords ? t('card.locate_on_map') : t('card.no_coords')}
                  >
                    {event.venue.name}
                  </button>
                </span>
              </div>
            )}
            {event.venue.address && (
              <div className="event-detail__meta-row">
                <span className="event-detail__meta-label">{t('detail.address')}</span>
                <span className="event-detail__meta-value event-detail__address">
                  {event.venue.address}
                  {cityZh && event.venue.address && !event.venue.address.includes(cityZh) && (
                    <span className="event-detail__city-tag">（{cityZh}）</span>
                  )}
                  {event.venue.geocoded && (
                    <span className="event-detail__geocoded">{t('detail.geocoded')}</span>
                  )}
                </span>
              </div>
            )}
            {event.organizers && event.organizers.length > 0 && (
              <div className="event-detail__meta-row">
                <span className="event-detail__meta-label">{t('detail.organizer')}</span>
                <span className="event-detail__meta-value">
                  {event.organizers.join('、')}
                </span>
              </div>
            )}
          </div>

          {/* 音樂專屬欄位（含 OPENTIX enrichment） */}
          {enrichedMusic && (enrichedMusic.composers?.length || enrichedMusic.program?.length || enrichedMusic.performers?.length) && (
            <section className="event-detail__section">
              <h3 className="event-detail__section-title">
                {t('detail.program_section')}
                {opentix && (opentix.performers?.length || opentix.program?.length) && (
                  <span className="event-detail__section-source">via OPENTIX</span>
                )}
              </h3>
              {enrichedMusic.performers && enrichedMusic.performers.length > 0 && (
                <div className="event-detail__list">
                  <span className="event-detail__list-label">{t('detail.performers')}</span>
                  <ul>{enrichedMusic.performers.map((p) => (
                    <li key={p}><WikiHover term={p} /></li>
                  ))}</ul>
                </div>
              )}
              {enrichedMusic.composers && enrichedMusic.composers.length > 0 && (
                <div className="event-detail__list">
                  <span className="event-detail__list-label">{t('detail.composers')}</span>
                  <ul>{enrichedMusic.composers.map((c) => (
                    <li key={c}><WikiHover term={c} /></li>
                  ))}</ul>
                </div>
              )}
              {enrichedMusic.program && enrichedMusic.program.length > 0 && (
                <div className="event-detail__list">
                  <span className="event-detail__list-label">{t('detail.program')}</span>
                  <ul>{enrichedMusic.program.map((p) => (<li key={p}>{p}</li>))}</ul>
                </div>
              )}
            </section>
          )}

          {/* 展覽專屬欄位 */}
          {event.exhibition && (event.exhibition.artists?.length || event.exhibition.curator || event.exhibition.medium) && (
            <section className="event-detail__section">
              <h3 className="event-detail__section-title">{t('detail.exhibition_section')}</h3>
              {event.exhibition.artists && event.exhibition.artists.length > 0 && (
                <div className="event-detail__list">
                  <span className="event-detail__list-label">{t('detail.artists')}</span>
                  <ul>{event.exhibition.artists.map((a) => (
                    <li key={a}><WikiHover term={a} /></li>
                  ))}</ul>
                </div>
              )}
              {event.exhibition.curator && (
                <div className="event-detail__list">
                  <span className="event-detail__list-label">{t('detail.curator')}</span>
                  <span>{event.exhibition.curator}</span>
                </div>
              )}
              {event.exhibition.medium && (
                <div className="event-detail__list">
                  <span className="event-detail__list-label">{t('detail.medium')}</span>
                  <span>{event.exhibition.medium}</span>
                </div>
              )}
            </section>
          )}

          {enrichedDescription && (
            <section className="event-detail__section">
              <h3 className="event-detail__section-title">
                {t('detail.description_section')}
                {!event.description && opentix?.description && (
                  <span className="event-detail__section-source">via OPENTIX</span>
                )}
                {lang !== 'zh' && (
                  <a
                    href={translateUrl(enrichedDescription)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="event-detail__translate event-detail__translate--inline"
                  >
                    🌐 {t('detail.translate')}
                  </a>
                )}
              </h3>
              <div className="event-detail__description">{enrichedDescription}</div>
            </section>
          )}

          {!enrichedDescription && !hasOpentixData && !event.music && !event.exhibition && (event.officialUrl || event.ticketUrl) && (
            <section className="event-detail__cta">
              <div className="event-detail__cta-icon">📋</div>
              <div className="event-detail__cta-text">
                <strong>{t('detail.cta_title')}</strong>
                <p>{t('detail.cta_text')}</p>
              </div>
              <div className="event-detail__cta-actions">
                {event.officialUrl && (
                  <a
                    className="event-detail__action event-detail__action--primary"
                    href={event.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    🌐 {t('detail.official_page')}
                  </a>
                )}
                {event.ticketUrl && event.ticketUrl !== event.officialUrl && (
                  <a
                    className="event-detail__action"
                    href={event.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    🎫 {t('detail.ticket_page')}
                  </a>
                )}
              </div>
            </section>
          )}

          <div className="event-detail__actions">
            <button
              type="button"
              className="event-detail__action event-detail__action--primary"
              onClick={() => requestExport(event)}
            >
              ➕ {t('card.add_to_calendar')}
            </button>
            <button
              type="button"
              className="event-detail__action"
              onClick={handleShare}
            >
              ↑ {shareLabel ?? t('detail.share')}
            </button>
            {hasGeo && (
              <a
                className="event-detail__action"
                href={googleMapsUrl({
                  lat: event.venue.lat,
                  lng: event.venue.lng,
                  address: event.venue.address,
                  name: event.venue.name,
                })}
                target="_blank"
                rel="noopener noreferrer"
              >
                📍 {t('detail.google_maps')}
              </a>
            )}
            {hasGeo && (
              <a
                className="event-detail__action"
                href={appleMapsUrl({
                  lat: event.venue.lat,
                  lng: event.venue.lng,
                  address: event.venue.address,
                  name: event.venue.name,
                })}
                target="_blank"
                rel="noopener noreferrer"
              >
                🍎 {t('detail.apple_maps')}
              </a>
            )}
            {event.ticketUrl && (
              <a
                className="event-detail__action"
                href={event.ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                🎫 {t('detail.tickets')}
              </a>
            )}
            {event.officialUrl && (
              <a
                className="event-detail__action"
                href={event.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                🌐 {t('detail.official')}
              </a>
            )}
            {event.category === 'music' && (
              <>
                <a
                  className="event-detail__action"
                  href={spotifySearchUrl(event.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t('detail.spotify_search')}
                >
                  🎧 Spotify
                </a>
                <a
                  className="event-detail__action"
                  href={youtubeSearchUrl(event.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t('detail.youtube_search')}
                >
                  ▶ YouTube
                </a>
              </>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
