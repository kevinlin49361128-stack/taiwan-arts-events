import { useTranslation } from 'react-i18next';
import { CITY_GROUPS, CITIES, type CityCode } from '../../data/cities';
import { useFilters } from '../../store/filters';

export function CitySelector() {
  const { t, i18n } = useTranslation();
  const city = useFilters((s) => s.city);
  const setCity = useFilters((s) => s.setCity);
  const useEn = i18n.language === 'en';

  return (
    <label className="city-selector">
      <span className="city-selector__label">{t('toolbar.region')}</span>
      <select
        className="city-selector__select"
        value={city}
        onChange={(e) => setCity(e.target.value as CityCode)}
      >
        {CITY_GROUPS.map((group) => (
          <optgroup key={group.region} label={group.label}>
            {group.cities.map((c) => (
              <option key={c.code} value={c.code}>
                {useEn ? c.nameEn : `${c.nameZh} · ${c.nameEn}`}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <span className="city-selector__caret" aria-hidden>
        ▾
      </span>
    </label>
  );
}

/** 用於 placeholder / 標題顯示當前縣市 */
export function CurrentCityLabel() {
  const city = useFilters((s) => s.city);
  const c = CITIES[city];
  return (
    <span>
      {c.nameZh} · {c.nameEn}
    </span>
  );
}
