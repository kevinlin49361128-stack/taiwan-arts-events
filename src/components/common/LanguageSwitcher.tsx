import { useTranslation } from 'react-i18next';
import { LANG_CODES, setLang, type LangCode } from '../../i18n';
import './LanguageSwitcher.css';

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const current = i18n.language as LangCode;

  return (
    <div className="lang-switcher" role="group" aria-label="Language">
      {LANG_CODES.map((code) => (
        <button
          key={code}
          type="button"
          className={
            'lang-switcher__btn' +
            (current === code ? ' lang-switcher__btn--active' : '')
          }
          onClick={() => setLang(code)}
          aria-pressed={current === code}
        >
          {t(`lang.${code}`)}
        </button>
      ))}
    </div>
  );
}
