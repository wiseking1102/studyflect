/**
 * Feature flags. Values are build-time constants on purpose: turning one on
 * needs a code review, not a database edit.
 */
export const FLAGS = {
  /** Paystack checkout, plans and entitlements. Off until keys and counsel exist. */
  payments: false,
  /** Guinness Record Mode event module. Off until guidelines are issued. */
  recordMode: false,
  /** On-screen calculator. Unconfirmed for 2027, so it stays off. */
  calculator: false,
  /** Keyboard shortcuts on the exam screen. */
  examKeyboardShortcuts: true,
} as const;

export type FlagName = keyof typeof FLAGS;

export function isEnabled(flag: FlagName): boolean {
  return FLAGS[flag];
}
