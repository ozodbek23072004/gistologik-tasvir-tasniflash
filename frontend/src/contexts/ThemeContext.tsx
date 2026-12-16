import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { AccentTheme, ThemeMode } from "@/constants/themes";
import { applyAccent, applyTheme, initialAccent, initialTheme } from "@/lib/theme";

interface ThemeContextValue {
  theme: ThemeMode;
  accent: AccentTheme;
  isDark: boolean;
  toggleTheme: () => void;
  setAccent: (accent: AccentTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(initialTheme);
  const [accent, setAccentState] = useState<AccentTheme>(initialAccent);

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => applyAccent(accent), [accent]);

  const toggleTheme = useCallback(
    () => setTheme((current) => (current === "dark" ? "light" : "dark")),
    [],
  );

  const value = useMemo(
    () => ({
      theme,
      accent,
      isDark: theme === "dark",
      toggleTheme,
      setAccent: setAccentState,
    }),
    [theme, accent, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme — ThemeProvider ichida ishlatilishi kerak");
  return ctx;
}
