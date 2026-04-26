import { useTheme } from '../../store/theme';
import { THEME_LIST } from '../../themes/tokens';
import './ThemeSwitcher.css';

export function ThemeSwitcher() {
  const theme = useTheme((s) => s.theme);
  const setTheme = useTheme((s) => s.setTheme);

  return (
    <div className="theme-switcher" role="group" aria-label="美術風格切換">
      {THEME_LIST.map((t) => (
        <button
          key={t.id}
          type="button"
          className={
            'theme-switcher__swatch' +
            (theme === t.id ? ' theme-switcher__swatch--active' : '')
          }
          style={{ background: t.swatch }}
          onClick={() => setTheme(t.id)}
          title={`${t.nameZh} · ${t.nameEn}`}
          aria-pressed={theme === t.id}
        />
      ))}
    </div>
  );
}
