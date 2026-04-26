import { useTranslation } from 'react-i18next';
import { useFavorites } from '../../store/favorites';
import './TabBar.css';

export type SidebarTab = 'calendar' | 'favorites';

interface Props {
  active: SidebarTab;
  onChange: (tab: SidebarTab) => void;
}

export function TabBar({ active, onChange }: Props) {
  const { t } = useTranslation();
  const favCount = useFavorites((s) => s.ids.length);

  return (
    <div className="tab-bar" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={active === 'calendar'}
        className={'tab-bar__tab' + (active === 'calendar' ? ' tab-bar__tab--active' : '')}
        onClick={() => onChange('calendar')}
      >
        📅 {t('tab.calendar')}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={active === 'favorites'}
        className={'tab-bar__tab' + (active === 'favorites' ? ' tab-bar__tab--active' : '')}
        onClick={() => onChange('favorites')}
      >
        ⭐ {t('tab.favorites')}
        {favCount > 0 && <span className="tab-bar__badge">{favCount}</span>}
      </button>
    </div>
  );
}
