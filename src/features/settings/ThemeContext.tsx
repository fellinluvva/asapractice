import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

type Theme = 'light' | 'dark';
const Ctx = createContext<{ theme: Theme; toggle: () => void } | null>(null);

/** Context API is used for low-frequency, UI-only global state (theme). */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<Theme>('icu-theme', 'light');
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  return <Ctx.Provider value={{ theme, toggle: () => setTheme(theme === 'light' ? 'dark' : 'light') }}>{children}</Ctx.Provider>;
}
export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useTheme must be used within ThemeProvider');
  return c;
}
