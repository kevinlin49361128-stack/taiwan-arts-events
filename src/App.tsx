import { useState } from 'react';
import './App.css';
import { useUrlState } from './hooks/useUrlState';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { ThemeProvider } from './themes/ThemeProvider';
import { MapPanel } from './components/map/MapPanel';
import { Sidebar } from './components/sidebar/Sidebar';
import { CalendarExportDialog } from './components/common/CalendarExportDialog';
import { EventDetailDialog } from './components/common/EventDetailDialog';
import { LegalDialog } from './components/common/LegalDialog';
import { PwaUpdateBanner } from './components/common/PwaUpdateBanner';

function App() {
  useUrlState();
  useKeyboardShortcuts();
  const [mapOpen, setMapOpen] = useState(false);

  return (
    <ThemeProvider>
      <PwaUpdateBanner />
      <div className={`app${mapOpen ? ' app--map-open' : ''}`}>
        <main className="app__map" aria-label="地圖">
          <MapPanel />
          {/* 手機版：關閉地圖按鈕 */}
          <button
            className="app__map-close"
            onClick={() => setMapOpen(false)}
            aria-label="關閉地圖"
          >
            ✕
          </button>
        </main>
        <aside className="app__sidebar" aria-label="側邊欄">
          <Sidebar onOpenMap={() => setMapOpen(true)} />
        </aside>
        <CalendarExportDialog />
        <EventDetailDialog />
        <LegalDialog />
      </div>
    </ThemeProvider>
  );
}

export default App;
