import type { AttemptStatus } from "./types";

export type AttemptAction = "start" | "answer" | "submit" | "expire" | "abandon";

const ALLOWED: Record<AttemptAction, AttemptStatus[]> = {
  start: ["created"],
  answer: ["active"],
  submit: ["active"],
  expire: ["active"],
  abandon: ["created", "active"],
};

export function canPerform(status: AttemptStatus, action: AttemptAction) {
  return ALLOWED[action].includes(status);
}

export function nextStatus(
  status: AttemptStatus,
  action: AttemptAction,
): AttemptStatus {
  if (!canPerform(status, action)) return status;
  switch (action) {
    case "start":
      return "active";
    case "submit":
      return "submitted";
    case "expire":
      return "expired";
    case "abandon":
      return "abandoned";
    default:
      return status;
  }
}

/**
 * A save is allowed while the attempt is active and the server expiry has not
 * passed. `graceSeconds` covers the gap between a click and its arrival.
 */
export function canAcceptAnswer(
  status: AttemptStatus,
  expiresAt: Date | null,
  now: Date,
  graceSeconds = 0,
): boolean {
  if (status !== "active" || !expiresAt) return false;
  return now.getTime() <= expiresAt.getTime() + graceSeconds * 1000;
}

/** Submit is idempotent: a second call after submit returns the same result. */
export function isTerminal(status: AttemptStatus): boolean {
  return status === "submitted" || status === "expired" || status === "abandoned";
}
