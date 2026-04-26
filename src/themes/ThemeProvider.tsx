import { useEffect, type ReactNode } from 'react';
import { useTheme } from '../store/theme';

/**
 * 把當前主題寫到 <html data-theme="X">，
 * CSS 變數依此切換。包圍整個 App。
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useTheme((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return <>{children}</>;
}
