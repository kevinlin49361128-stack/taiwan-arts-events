import { useShallow } from 'zustand/react/shallow';
import { useTranslation } from 'react-i18next';
import { useFilters } from '../../store/filters';
import './DateRangeChips.css';

const RANGES = ['today', 'weekend', 'next7'] as const;

export function DateRangeChips() {
  const { t } = useTranslation();
  const { dateRange, setDateRange } = useFilters(
    useShallow((s) => ({ dateRange: s.dateRange, setDateRange: s.setDateRange })),
  );

  return (
    <div className="date-range-chips" role="group">
      <button
        type="button"
        className={'date-range-chip' + (dateRange === null ? ' date-range-chip--active' : '')}
        onClick={() => setDateRange(null)}
      >
        {t('range.month')}
      </button>
      {RANGES.map((r) => (
        <button
          key={r}
          type="button"
          className={'date-range-chip' + (dateRange === r ? ' date-range-chip--active' : '')}
          onClick={() => setDateRange(r)}
        >
          {t(`range.${r}`)}
        </button>
      ))}
    </div>
  );
}
