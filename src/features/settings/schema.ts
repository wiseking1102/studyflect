import { SUPPORT_EMAIL } from "@/config/brand";

export type SiteSettings = {
  priceNaira: number;
  trialDays: number;
  accessDays: number;
  paymentsOn: boolean;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  announcement: string;
  supportEmail: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  priceNaira: 5000,
  trialDays: 7,
  accessDays: 365,
  paymentsOn: false,
  headline: "Practise like it is exam day.",
  subheadline: "Computer-based UTME mocks, every option explained, and what to study next.",
  ctaLabel: "Start free",
  announcement: "",
  supportEmail: SUPPORT_EMAIL,
};

const int = (value: unknown, min: number, max: number, fallback: number) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
};
const text = (value: unknown, max: number, fallback: string) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, max) : fallback;

/** Never trust stored or posted values: anything out of range falls back. */
export function parseSettings(raw: Record<string, unknown>): SiteSettings {
  const d = DEFAULT_SETTINGS;
  return {
    priceNaira: int(raw.priceNaira, 100, 1_000_000, d.priceNaira),
    trialDays: int(raw.trialDays, 0, 90, d.trialDays),
    accessDays: int(raw.accessDays, 1, 1095, d.accessDays),
    paymentsOn: raw.paymentsOn === true,
    headline: text(raw.headline, 60, d.headline),
    subheadline: text(raw.subheadline, 160, d.subheadline),
    ctaLabel: text(raw.ctaLabel, 18, d.ctaLabel),
    announcement: typeof raw.announcement === "string" ? raw.announcement.trim().slice(0, 120) : "",
    supportEmail: text(raw.supportEmail, 120, d.supportEmail),
  };
}

export const naira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;
