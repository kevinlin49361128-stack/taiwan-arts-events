import './App.css';
import { useUrlState } from './hooks/useUrlState';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { ThemeProvider } from './themes/ThemeProvider';
import { MapPanel } from './components/map/MapPanel';
import { Sidebar } from './components/sidebar/Sidebar';
import { CalendarExportDialog } from './components/common/CalendarExportDialog';
import { EventDetailDialog } from './components/common/EventDetailDialog';
import { LegalDialog } from './components/common/LegalDialog';

function App() {
  useUrlState();
  useKeyboardShortcuts();
  return (
    <ThemeProvider>
      <div className="app">
        <main className="app__map" aria-label="地圖">
          <MapPanel />
        </main>
        <aside className="app__sidebar" aria-label="側邊欄">
          <Sidebar />
        </aside>
        <CalendarExportDialog />
        <EventDetailDialog />
        <LegalDialog />
      </div>
    </ThemeProvider>
  );
}

export default App;
