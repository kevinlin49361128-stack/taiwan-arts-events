import { useShallow } from 'zustand/react/shallow';
import { useTranslation, Trans } from 'react-i18next';
import { useCalendarExport } from '../../store/calendarExport';
import { CATEGORIES } from '../../data/categories';
import { googleCalendarAddUrl, outlookCalendarAddUrl } from '../../lib/calendarUrls';
import './CalendarExportDialog.css';
import './ConfirmDialog.css';
import { useEffect } from 'react';

export function CalendarExportDialog() {
  const { t } = useTranslation();
  const {
    pendingEvent,
    lastExported,
    gcalBusy,
    gcalEnabled,
    confirm,
    confirmGoogle,
    cancel,
    clearToast,
  } = useCalendarExport(
    useShallow((s) => ({
      pendingEvent: s.pendingEvent,
      lastExported: s.lastExported,
      gcalBusy: s.gcalBusy,
      gcalEnabled: s.gcalEnabled,
      confirm: s.confirm,
      confirmGoogle: s.confirmGoogle,
      cancel: s.cancel,
      clearToast: s.clearToast,
    })),
  );

  useEffect(() => {
    if (!pendingEvent) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancel();
      if (e.key === 'Enter') confirm();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pendingEvent, cancel, confirm]);

  return (
    <>
      {pendingEvent && (
        <div
          className="confirm-dialog__backdrop"
          onClick={cancel}
          role="presentation"
        >
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cal-export-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="cal-export-title" className="confirm-dialog__title">
              {t('export.title')}
            </h3>
            <div className="confirm-dialog__message">
              <Trans
                i18nKey="export.body_template"
                values={{ title: pendingEvent.title }}
                components={{ strong: <strong /> }}
              />
              <div className="calendar-export-dialog__meta">
                <span style={{ color: CATEGORIES[pendingEvent.category].color }}>
                  {CATEGORIES[pendingEvent.category].icon} {t(`category.${pendingEvent.category}`)}
                </span>
                <span> · </span>
                <span>{pendingEvent.startDate.slice(0, 10).replace(/-/g, '/')}</span>
                {pendingEvent.venue.name && (
                  <>
                    <span> · </span>
                    <span>{pendingEvent.venue.name}</span>
                  </>
                )}
              </div>
            </div>
            <div className="calendar-export-dialog__options">
              <a
                className="calendar-export-dialog__option calendar-export-dialog__option--primary"
                href={googleCalendarAddUrl(pendingEvent)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  // 開啟 Google 後 toast 顯示
                  setTimeout(() => {
                    useCalendarExport.setState({
                      pendingEvent: null,
                      lastExported: `${pendingEvent.title}（Google）`,
                    });
                    setTimeout(() => {
                      const cur = useCalendarExport.getState().lastExported;
                      if (cur && cur.startsWith(pendingEvent.title)) {
                        useCalendarExport.setState({ lastExported: null });
                      }
                    }, 3000);
                  }, 0);
                }}
              >
                <span className="calendar-export-dialog__option-icon">📅</span>
                <span className="calendar-export-dialog__option-body">
                  <strong>Google Calendar</strong>
                  <small>{t('export.direct_add')}</small>
                </span>
              </a>

              <button
                type="button"
                className="calendar-export-dialog__option"
                onClick={confirm}
                disabled={gcalBusy}
              >
                <span className="calendar-export-dialog__option-icon">🍎</span>
                <span className="calendar-export-dialog__option-body">
                  <strong>Apple Calendar</strong>
                  <small>{t('export.via_ics')}</small>
                </span>
              </button>

              <a
                className="calendar-export-dialog__option"
                href={outlookCalendarAddUrl(pendingEvent)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setTimeout(() => {
                    useCalendarExport.setState({
                      pendingEvent: null,
                      lastExported: `${pendingEvent.title}（Outlook）`,
                    });
                    setTimeout(() => {
                      const cur = useCalendarExport.getState().lastExported;
                      if (cur && cur.startsWith(pendingEvent.title)) {
                        useCalendarExport.setState({ lastExported: null });
                      }
                    }, 3000);
                  }, 0);
                }}
              >
                <span className="calendar-export-dialog__option-icon">📨</span>
                <span className="calendar-export-dialog__option-body">
                  <strong>Outlook</strong>
                  <small>{t('export.direct_add')}</small>
                </span>
              </a>

              {gcalEnabled && (
                <button
                  type="button"
                  className="calendar-export-dialog__option"
                  onClick={confirmGoogle}
                  disabled={gcalBusy}
                >
                  <span className="calendar-export-dialog__option-icon">🔐</span>
                  <span className="calendar-export-dialog__option-body">
                    <strong>{gcalBusy ? t('export.add_to_google_busy') : t('export.add_to_google_oauth')}</strong>
                    <small>{t('export.via_oauth')}</small>
                  </span>
                </button>
              )}
            </div>

            <div className="confirm-dialog__actions calendar-export-dialog__cancel-row">
              <button
                type="button"
                className="confirm-dialog__btn"
                onClick={cancel}
                disabled={gcalBusy}
              >
                {t('export.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {lastExported && (
        <div
          className="calendar-export-toast"
          role="status"
          onClick={clearToast}
        >
          {t('export.success', { name: lastExported })}
        </div>
      )}
    </>
  );
}
