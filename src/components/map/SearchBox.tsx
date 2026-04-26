import { useTranslation } from 'react-i18next';
import { useFilters } from '../../store/filters';
import './SearchBox.css';

export function SearchBox() {
  const { t } = useTranslation();
  const search = useFilters((s) => s.search);
  const setSearch = useFilters((s) => s.setSearch);

  return (
    <label className="search-box">
      <span className="search-box__icon" aria-hidden>
        🔍
      </span>
      <input
        type="search"
        className="search-box__input"
        placeholder={t('toolbar.search_placeholder')}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {search && (
        <button
          type="button"
          className="search-box__clear"
          onClick={() => setSearch('')}
          aria-label={t('toolbar.search_clear')}
        >
          ✕
        </button>
      )}
    </label>
  );
}
