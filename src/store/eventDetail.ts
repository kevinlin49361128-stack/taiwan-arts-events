import { create } from 'zustand';
import type { Event } from '../types/event';

interface EventDetailState {
  event: Event | null;
  open: (e: Event) => void;
  close: () => void;
}

export const useEventDetail = create<EventDetailState>((set) => ({
  event: null,
  open: (event) => set({ event }),
  close: () => set({ event: null }),
}));
