import { useEffect, useRef, useState } from "react";

import { MoonIcon, SunIcon } from "@/components/icons";
import { ACCENTS } from "@/constants/themes";
import { useTheme } from "@/contexts/ThemeContext";

/** Mavzu va fon rangi (aksent) tanlash — bitta kichik panel. */
export function ThemeMenu() {
  const { isDark, accent, toggleTheme, setAccent } = useTheme();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={boxRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Mavzu va fon rangini tanlash"
        className="surface grid h-10 w-10 place-items-center rounded-full text-sub transition hover:text-accent"
      >
        {isDark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
      </button>

      {open && (
        <div className="surface absolute right-0 z-20 mt-2 w-56 rounded-2xl p-3">
          <p className="px-1 text-[11px] font-semibold tracking-wide text-muted uppercase">Ko'rinish</p>
          <button
            type="button"
            onClick={toggleTheme}
            className="mt-2 flex w-full items-center justify-between rounded-xl border border-line px-3 py-2 text-sm font-medium text-ink transition hover:bg-hover"
          >
            {isDark ? "Qorong'i" : "Yorug'"}
            <span className="text-xs text-muted">almashtirish</span>
          </button>

          <p className="mt-4 px-1 text-[11px] font-semibold tracking-wide text-muted uppercase">Fon rangi</p>
          <div className="mt-2 grid grid-cols-6 gap-1.5">
            {ACCENTS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setAccent(option.id)}
                title={option.label}
                aria-label={option.label}
                aria-pressed={accent === option.id}
                style={{ backgroundImage: `linear-gradient(135deg, ${option.swatch}, ${option.swatch2})` }}
                className={`h-7 w-7 rounded-full ring-offset-2 ring-offset-surface transition ${
                  accent === option.id ? "ring-2 ring-ink" : "ring-1 ring-black/10 hover:scale-110"
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
