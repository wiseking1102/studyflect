/**
 * The server owns the clock. The client only displays the difference between
 * the server expiry and the server time it was told, corrected for the local
 * clock offset. A changed device clock cannot buy extra time on the server.
 */
export function clockOffsetMs(serverNow: Date, clientNow: Date): number {
  return serverNow.getTime() - clientNow.getTime();
}

export function serverNowMs(clientNow: Date, offsetMs: number): number {
  return clientNow.getTime() + offsetMs;
}

export function remainingSeconds(expiresAt: Date, nowMs: number): number {
  const remaining = Math.floor((expiresAt.getTime() - nowMs) / 1000);
  return remaining > 0 ? remaining : 0;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds]
    .map((part) => part.toString().padStart(2, "0"))
    .join(":");
}

export const TIME_WARNINGS_SECONDS = [30 * 60, 10 * 60, 5 * 60] as const;

/** Returns the warning that started in the last tick, if any. */
export function dueWarning(secondsLeft: number, previousSecondsLeft: number) {
  for (const threshold of TIME_WARNINGS_SECONDS) {
    if (previousSecondsLeft > threshold && secondsLeft <= threshold) {
      return threshold;
    }
  }
  return null;
}

export function warningText(threshold: number): string {
  const minutes = Math.round(threshold / 60);
  return `${minutes} minutes left in this paper.`;
}
