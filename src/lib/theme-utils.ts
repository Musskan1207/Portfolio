import type { CSSProperties } from "react";
import type { CardStyle, FontPairing, ThemeSettingsData } from "./types";

export function isHexDark(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(37, 99, 235, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function buildThemeCssVars(theme: ThemeSettingsData): CSSProperties {
  const dark = theme.preset === "dark" || isHexDark(theme.backgroundSurface);
  const borderSubtle = dark ? "rgba(148, 163, 184, 0.18)" : "#E2E8F0";
  const textMuted = dark ? "#94A3B8" : "#475569";
  const textSubtle = dark ? "#64748B" : "#64748B";
  const surfaceSoft = dark ? "rgba(30, 41, 59, 0.65)" : "#F1F5F9";

  return {
    "--bg-surface": theme.backgroundSurface,
    "--card-surface": theme.cardSurface,
    "--text-primary": theme.textPrimary,
    "--text-muted": textMuted,
    "--text-subtle": textSubtle,
    "--border-subtle": borderSubtle,
    "--surface-soft": surfaceSoft,
    "--accent-primary": theme.primaryAccent,
    "--accent-secondary": theme.secondaryAccent,
    "--accent-soft": hexToRgba(theme.primaryAccent, dark ? 0.16 : 0.09),
    "--accent-border": hexToRgba(theme.primaryAccent, dark ? 0.32 : 0.22),
  } as CSSProperties;
}

export function getCardClassName(cardStyle: CardStyle, isDark: boolean): string {
  switch (cardStyle) {
    case "elevated":
      return isDark
        ? "border border-white/10 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.65)]"
        : "border border-slate-200/70 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.09)]";
    case "glass":
      return isDark
        ? "border border-white/15 backdrop-blur-xl bg-opacity-75 shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
        : "border border-white/70 backdrop-blur-xl shadow-[0_8px_30px_rgba(15,23,42,0.05)]";
    case "bordered":
    default:
      return isDark
        ? "border border-slate-800 shadow-sm"
        : "border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.03)]";
  }
}

export function getFontPairingClass(pairing: FontPairing): string {
  switch (pairing) {
    case "geometric":
      return "font-pairing-geometric";
    case "technical":
      return "font-pairing-technical";
    case "editorial":
    default:
      return "font-pairing-editorial";
  }
}
