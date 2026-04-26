import { useShallow } from 'zustand/react/shallow';
import { useEvents } from '../../hooks/useEvents';
import { useFilters } from '../../store/filters';
import { CITIES } from '../../data/cities';
import { CATEGORIES, CATEGORY_LIST } from '../../data/categories';
import type { EventCategory } from '../../types/event';
import './DataDebugPanel.css';

/**
 * Phase 1.2 暫時用的 debug panel — 驗證 adapter + useEvents 正常運作。
 * Phase 1.6/1.7 會被 MonthCalendar + EventList 取代。
 */
export function DataDebugPanel() {
  const { city, categories, monthCursor, toggleCategory, shiftMonth } = useFilters(
    useShallow((s) => ({
      city: s.city,
      categories: s.categories,
      monthCursor: s.monthCursor,
      toggleCategory: s.toggleCategory,
      shiftMonth: s.shiftMonth,
    })),
  );

  const { events, allFetched, isLoading, isFetching, error, pendingGeocodes } =
    useEvents();

  const monthLabel = `${monthCursor.getFullYear()}/${String(monthCursor.getMonth() + 1).padStart(2, '0')}`;

  // 依類別計數
  const byCategory: Record<EventCategory, number> = Object.fromEntries(
    CATEGORY_LIST.map((c) => [c.id, 0]),
  ) as Record<EventCategory, number>;
  for (const e of events) byCategory[e.category]++;

  return (
    <div className="debug-panel">
      <div className="debug-panel__row">
        <span className="debug-panel__label">縣市</span>
        <span className="debug-panel__value">{CITIES[city].nameZh}</span>
      </div>

      <div className="debug-panel__row">
        <span className="debug-panel__label">月份</span>
        <span className="debug-panel__value">
          <button onClick={() => shiftMonth(-1)}>◀</button>
          <span style={{ margin: '0 0.5em' }}>{monthLabel}</span>
          <button onClick={() => shiftMonth(1)}>▶</button>
        </span>
      </div>

      <div className="debug-panel__categories">
        <div className="debug-panel__label">類別</div>
        <div className="debug-panel__cats">
          {CATEGORY_LIST.map((c) => {
            const active = categories.includes(c.id);
            return (
              <button
                key={c.id}
                className={
                  'debug-panel__cat' +
                  (active ? ' debug-panel__cat--active' : '')
                }
                style={active ? { borderColor: c.color, color: c.color } : undefined}
                onClick={() => toggleCategory(c.id)}
                title={c.nameEn}
              >
                <span style={{ marginRight: 4 }}>{c.icon}</span>
                {c.nameZh}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="debug-panel__divider" />

      {error ? (
        <div style={{ color: 'salmon' }}>錯誤：{(error as Error).message}</div>
      ) : isLoading ? (
        <div className="debug-panel__loading">⋯ 載入活動資料中</div>
      ) : (
        <>
          <div className="debug-panel__stat">
            {isFetching && <span style={{ opacity: 0.6 }}>↻ </span>}
            本月 <strong>{events.length}</strong> 筆 / 全期 {allFetched.length} 筆
            {pendingGeocodes > 0 && (
              <span style={{ marginLeft: '0.75em', fontSize: 12, color: 'var(--text-subtle)' }}>
                · 補位中 {pendingGeocodes}
              </span>
            )}
          </div>
          <div className="debug-panel__stat" style={{ fontSize: 12 }}>
            有座標 {events.filter((e) => e.venue.lat != null).length} ·
            缺座標 {events.filter((e) => e.venue.lat == null).length} ·
            已補位{' '}
            <span style={{ color: '#3F6B5C' }}>
              {events.filter((e) => e.venue.geocoded).length}
            </span>
          </div>
          <ul className="debug-panel__cat-counts">
            {CATEGORY_LIST.filter((c) => byCategory[c.id] > 0).map((c) => (
              <li key={c.id}>
                <span style={{ color: c.color }}>{c.icon}</span> {c.nameZh}：
                {byCategory[c.id]} 筆
              </li>
            ))}
          </ul>

          <hr className="debug-panel__divider" />

          <div className="debug-panel__label">前 5 筆預覽</div>
          <ul className="debug-panel__samples">
            {events.slice(0, 5).map((e) => (
              <li key={e.id}>
                <div className="debug-panel__sample-title">{e.title}</div>
                <div className="debug-panel__sample-meta">
                  {CATEGORIES[e.category].nameZh} ·{' '}
                  {e.venue.name || '（未填場館）'} ·{' '}
                  {e.startDate.slice(0, 10)}
                  {e.venue.lat == null && (
                    <span style={{ color: 'salmon' }}> ⚠ 缺座標</span>
                  )}
                  {e.venue.geocoded && (
                    <span style={{ color: '#3F6B5C' }}> ✓ 已補位</span>
                  )}
                </div>
              </li>
            ))}
            {events.length === 0 && (
              <li style={{ opacity: 0.6 }}>本月在此縣市/類別無活動</li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}
