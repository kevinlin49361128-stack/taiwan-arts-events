import { useShallow } from 'zustand/react/shallow';
import { useTranslation } from 'react-i18next';
import { useFilters } from '../../store/filters';
import { CATEGORY_LIST } from '../../data/categories';
import './CategoryFilter.css';

export function CategoryFilter() {
  const { t } = useTranslation();
  const { categories, toggleCategory } = useFilters(
    useShallow((s) => ({
      categories: s.categories,
      toggleCategory: s.toggleCategory,
    })),
  );

  return (
    <div className="category-filter" role="group">
      {CATEGORY_LIST.map((c) => {
        const active = categories.includes(c.id);
        const name = t(`category.${c.id}`);
        return (
          <button
            key={c.id}
            type="button"
            className={'category-chip' + (active ? ' category-chip--active' : '')}
            style={
              active
                ? { borderColor: c.color, color: c.color }
                : undefined
            }
            onClick={() => toggleCategory(c.id)}
            title={c.nameEn}
            aria-pressed={active}
          >
            <span className="category-chip__icon" style={active ? { color: c.color } : undefined}>
              {c.icon}
            </span>
            {name}
          </button>
        );
      })}
    </div>
  );
}
