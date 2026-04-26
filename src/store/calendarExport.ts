import { create } from 'zustand';
import type { Event } from '../types/event';
import { downloadIcs } from '../lib/ics';
import { addEventToGoogleCalendar, isGoogleCalendarAvailable } from '../lib/gcal';

interface CalendarExportState {
  pendingEvent: Event | null;
  /** 「最近一次匯出」的標題 — 用於 toast */
  lastExported: string | null;
  /** 進行中的 Google Calendar 寫入 — 用於 button loading */
  gcalBusy: boolean;
  /** 是否啟用 Google Calendar 選項（依 env） */
  gcalEnabled: boolean;
  request: (e: Event) => void;
  confirm: () => void;
  confirmGoogle: () => Promise<void>;
  cancel: () => void;
  clearToast: () => void;
}

export const useCalendarExport = create<CalendarExportState>((set, get) => ({
  pendingEvent: null,
  lastExported: null,
  gcalBusy: false,
  gcalEnabled: isGoogleCalendarAvailable(),
  request: (e) => set({ pendingEvent: e }),
  confirm: () => {
    const e = get().pendingEvent;
    if (!e) return;
    try {
      downloadIcs(e);
      set({ pendingEvent: null, lastExported: `${e.title}.ics` });
      setTimeout(() => {
        if (get().lastExported === `${e.title}.ics`) set({ lastExported: null });
      }, 3000);
    } catch (err) {
      console.error('[ics] export failed:', err);
      alert(`匯出失敗：${(err as Error).message}`);
      set({ pendingEvent: null });
    }
  },
  confirmGoogle: async () => {
    const e = get().pendingEvent;
    if (!e) return;
    set({ gcalBusy: true });
    try {
      await addEventToGoogleCalendar(e);
      set({
        pendingEvent: null,
        gcalBusy: false,
        lastExported: `${e.title}（Google Calendar）`,
      });
      setTimeout(() => {
        const cur = get().lastExported;
        if (cur && cur.startsWith(e.title)) set({ lastExported: null });
      }, 3000);
    } catch (err) {
      console.error('[gcal] failed:', err);
      alert(`寫入 Google Calendar 失敗：${(err as Error).message}`);
      set({ gcalBusy: false });
    }
  },
  cancel: () => set({ pendingEvent: null }),
  clearToast: () => set({ lastExported: null }),
}));
