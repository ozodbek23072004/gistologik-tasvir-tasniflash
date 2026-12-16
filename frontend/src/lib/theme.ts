import { ACCENTS, type AccentTheme, type ThemeMode } from "@/constants/themes";

const THEME_KEY = "gistologiya_theme";
const ACCENT_KEY = "gistologiya_accent";
export const DEFAULT_ACCENT: AccentTheme = "blue";

export function initialTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function initialAccent(): AccentTheme {
  const saved = localStorage.getItem(ACCENT_KEY);
  return ACCENTS.find((item) => item.id === saved)?.id ?? DEFAULT_ACCENT;
}

export function applyTheme(theme: ThemeMode): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  localStorage.setItem(THEME_KEY, theme);
}

export function applyAccent(accent: AccentTheme): void {
  document.documentElement.dataset.accent = accent;
  localStorage.setItem(ACCENT_KEY, accent);
}
