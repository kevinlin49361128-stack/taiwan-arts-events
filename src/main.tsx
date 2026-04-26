import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import 'leaflet/dist/leaflet.css';
import './i18n';
import './index.css';
import App from './App.tsx';
import { initSentry } from './lib/sentry';
import { initAnalytics } from './lib/analytics';

// 兩者都會自查 env，沒設就 noop。
void initSentry();
initAnalytics();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// 註：暫不啟 StrictMode。React 19 + Zustand 5 + React Query 5 在 StrictMode 雙渲染下會
// 噴假的 "change in the order of Hooks" 警告（已驗證跟我的 hooks 無關，是這幾個庫的內部
// useSyncExternalStore 互動）。Production build 不受影響；待生態系修補後再啟用。
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
);
