import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'tw.kevinlin.artsevents',
  appName: '藝文行事曆',
  webDir: 'dist',
  ios: {
    contentInset: 'automatic',
    scrollEnabled: true,
  },
  server: {
    // 讓 Capacitor WKWebView 允許連外 API（開發時設 allowNavigation，正式不需要）
  },
};

export default config;
