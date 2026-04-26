import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import { useFilters } from '../../store/filters';
import { useEvents } from '../../hooks/useEvents';
import { useDayEvents, isoDate } from '../../hooks/useDayEvents';
import './YearHeatmap.css';

/**
 * GitHub 風格年度熱圖 — 從現在 ± 6 個月的日活動密度。
 * 7 列（週日到週六）× 約 53 行（一年的週數）
 */
export function YearHeatmap() {
  const { t } = useTranslation();
  const { allFetched } = useEvents();
  const { setMonthCursor, setSelectedDate } = useFilters(
    useShallow((s) => ({ setMonthCursor: s.setMonthCursor, setSelectedDate: s.setSelectedDate })),
  );

  const dayMap = useDayEvents(allFetched);

  const cells = useMemo(() => {
    // 從 6 個月前的週日開始，到 6 個月後
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setMonth(start.getMonth() - 6);
    // 對齊到該週的週日
    start.setDate(start.getDate() - start.getDay());
    const totalWeeks = 53;
    const weeks: Array<Array<{ date: Date; count: number; key: string; isToday: boolean; monthLabel?: string }>> = [];
    for (let w = 0; w < totalWeeks; w++) {
      const week = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        const k = isoDate(date);
        const events = dayMap.get(k)?.events ?? [];
        week.push({
          date,
          count: events.length,
          key: k,
          isToday: date.getTime() === today.getTime(),
          monthLabel: date.getDate() <= 7 && d === 0 ? `${date.getMonth() + 1}` : undefined,
        });
      }
      weeks.push(week);
    }
    return weeks;
  }, [dayMap]);

  // count → bin（0/低/中/高/極高）
  const maxCount = Math.max(...cells.flat().map((c) => c.count), 1);
  const intensity = (n: number): number => {
    if (n === 0) return 0;
    const r = n / maxCount;
    if (r < 0.25) return 1;
    if (r < 0.5) return 2;
    if (r < 0.75) return 3;
    return 4;
  };

  const onClickDay = (date: Date) => {
    setMonthCursor(new Date(date.getFullYear(), date.getMonth(), 1));
    setSelectedDate(date);
  };

  return (
    <div className="year-heatmap">
      <h3 className="year-heatmap__title">{t('heatmap.title')}</h3>
      <div className="year-heatmap__scroll">
        <div className="year-heatmap__grid">
          {cells.map((week, wi) => (
            <div className="year-heatmap__week" key={wi}>
              {week[0].monthLabel && (
                <span className="year-heatmap__month-label">
                  {t('heatmap.month_short', { m: week[0].monthLabel })}
                </span>
              )}
              {week.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={
                    'year-heatmap__cell year-heatmap__cell--lvl-' + intensity(c.count) +
                    (c.isToday ? ' year-heatmap__cell--today' : '')
                  }
                  title={`${c.key} · ${c.count} 場`}
                  onClick={() => onClickDay(c.date)}
                  aria-label={`${c.key} ${c.count} events`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="year-heatmap__legend">
        <span>{t('heatmap.less')}</span>
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={`year-heatmap__cell year-heatmap__cell--lvl-${i}`} />
        ))}
        <span>{t('heatmap.more')}</span>
      </div>
    </div>
  );
}
