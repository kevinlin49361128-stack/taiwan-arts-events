import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useTranslation } from 'react-i18next';
import { useFilters } from '../../store/filters';
import { useEvents } from '../../hooks/useEvents';
import { useDayEvents, isoDate, isSameDay } from '../../hooks/useDayEvents';
import { CATEGORIES } from '../../data/categories';
import type { EventCategory } from '../../types/event';
import './MonthCalendar.css';

interface DayCell {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isPast: boolean;
  isSelected: boolean;
  dateKey: string;
  totalEvents: number;
  topCategories: EventCategory[];
}

export function MonthCalendar() {
  const { t, i18n } = useTranslation();
  const { monthCursor, selectedDate, shiftMonth, setSelectedDate } = useFilters(
    useShallow((s) => ({
      monthCursor: s.monthCursor,
      selectedDate: s.selectedDate,
      shiftMonth: s.shiftMonth,
      setSelectedDate: s.setSelectedDate,
    })),
  );

  const { allFetched } = useEvents();
  const dayMap = useDayEvents(allFetched);
  const weekdayLabels = (t('calendar.weekdays', { returnObjects: true }) as string[]) || [
    '日', '一', '二', '三', '四', '五', '六',
  ];

  const cells: DayCell[] = useMemo(() => {
    // monthCursor = 該月 1 號 00:00
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay(); // 0=Sun
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const arr: DayCell[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(year, month, 1 - startOffset + i);
      const k = isoDate(d);
      const dayInfo = dayMap.get(k);
      const counts = dayInfo?.categoryCounts ?? {};
      const top: EventCategory[] = Object.entries(counts)
        .sort((a, b) => (b[1] as number) - (a[1] as number))
        .slice(0, 3)
        .map(([c]) => c as EventCategory);
      arr.push({
        date: d,
        isCurrentMonth: d.getMonth() === month,
        isToday: isSameDay(d, today),
        isPast: d.getTime() < today.getTime(),
        isSelected: !!selectedDate && isSameDay(d, selectedDate),
        dateKey: k,
        totalEvents: dayInfo?.events.length ?? 0,
        topCategories: top,
      });
    }
    return arr;
  }, [monthCursor, dayMap, selectedDate]);

  // 依語言不同的月份格式
  const lng = i18n.language;
  const y = monthCursor.getFullYear();
  const m = monthCursor.getMonth() + 1;
  const monthLabel =
    lng === 'en'
      ? new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long' }).format(monthCursor)
      : lng === 'ja'
      ? `${y} 年 ${m} 月`
      : `${y} 年 ${m} 月`;

  return (
    <div className="month-calendar">
      <div className="month-calendar__nav">
        <button
          type="button"
          className="month-calendar__nav-btn"
          onClick={() => shiftMonth(-1)}
          aria-label={t('calendar.prev_month')}
        >
          ◀
        </button>
        <span className="month-calendar__title">{monthLabel}</span>
        <button
          type="button"
          className="month-calendar__nav-btn"
          onClick={() => shiftMonth(1)}
          aria-label={t('calendar.next_month')}
        >
          ▶
        </button>
      </div>

      <div className="month-calendar__weekdays" role="row">
        {weekdayLabels.map((w, i) => (
          <span
            key={i}
            className={
              'month-calendar__weekday' +
              (i === 0 ? ' month-calendar__weekday--sun' : '') +
              (i === 6 ? ' month-calendar__weekday--sat' : '')
            }
          >
            {w}
          </span>
        ))}
      </div>

      <div className="month-calendar__grid">
        {cells.map((c) => (
          <button
            key={c.dateKey}
            type="button"
            className={
              'month-calendar__cell' +
              (c.isCurrentMonth ? '' : ' month-calendar__cell--other') +
              (c.isToday ? ' month-calendar__cell--today' : '') +
              (c.isPast ? ' month-calendar__cell--past' : '') +
              (c.isSelected ? ' month-calendar__cell--selected' : '') +
              (c.totalEvents > 0 ? ' month-calendar__cell--has-events' : '')
            }
            onClick={() =>
              setSelectedDate(c.isSelected ? null : c.date)
            }
            disabled={!c.isCurrentMonth}
          >
            <span className="month-calendar__day-num">{c.date.getDate()}</span>
            {c.totalEvents > 0 && (
              <span className="month-calendar__dots" aria-hidden>
                {c.topCategories.map((cat) => (
                  <span
                    key={cat}
                    className="month-calendar__dot"
                    style={{ background: CATEGORIES[cat].color }}
                  />
                ))}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
