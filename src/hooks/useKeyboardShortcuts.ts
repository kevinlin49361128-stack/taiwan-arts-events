import { useEffect } from 'react';
import { useFilters } from '../store/filters';
import { useEventDetail } from '../store/eventDetail';
import { useCalendarExport } from '../store/calendarExport';

/**
 * 全域鍵盤快捷鍵：
 *   ← → ：上 / 下個月（焦點不在輸入框時）
 *   Cmd/Ctrl + K：focus 搜尋框
 *   Esc：關掉 dialogs（已由 dialog 元件自己處理，不衝突）
 */
export function useKeyboardShortcuts() {
  const shiftMonth = useFilters((s) => s.shiftMonth);
  const detailEvent = useEventDetail((s) => s.event);
  const exportPending = useCalendarExport((s) => s.pendingEvent);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // 任何 dialog 開著時，不要搶 ← →
      if (detailEvent || exportPending) return;

      // 焦點在輸入框 → 不處理（除了 Cmd+K）
      const inForm =
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT';

      // Cmd/Ctrl + K → 焦點搜尋
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        const input = document.querySelector<HTMLInputElement>('.search-box__input');
        if (input) {
          input.focus();
          input.select();
          e.preventDefault();
        }
        return;
      }

      if (inForm) return;

      if (e.key === 'ArrowLeft' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        shiftMonth(-1);
      } else if (e.key === 'ArrowRight' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        shiftMonth(1);
      }
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [shiftMonth, detailEvent, exportPending]);
}
