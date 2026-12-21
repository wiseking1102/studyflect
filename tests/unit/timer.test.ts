import { describe, expect, it } from "vitest";
import {
  clockOffsetMs,
  dueWarning,
  formatClock,
  remainingSeconds,
  serverNowMs,
} from "@/lib/exam/timer";

describe("timer", () => {
  it("formats a clock with hours, minutes and seconds", () => {
    expect(formatClock(0)).toBe("00:00:00");
    expect(formatClock(6139)).toBe("01:42:19");
    expect(formatClock(7200)).toBe("02:00:00");
  });

  it("never goes below zero", () => {
    expect(remainingSeconds(new Date("2027-01-01T00:00:00Z"), Date.parse("2027-01-01T00:00:10Z"))).toBe(0);
  });

  it("corrects for clock offset so a slow device clock still sees server time", () => {
    const serverNow = new Date("2027-03-01T10:00:00Z");
    const clientNow = new Date("2027-03-01T09:58:00Z");
    const offset = clockOffsetMs(serverNow, clientNow);
    expect(offset).toBe(120_000);
    expect(new Date(serverNowMs(clientNow, offset)).toISOString()).toBe(
      serverNow.toISOString(),
    );
  });

  it("reports a warning only when a threshold is crossed", () => {
    expect(dueWarning(1800, 1801)).toBe(1800);
    expect(dueWarning(1799, 1800)).toBeNull();
    expect(dueWarning(600, 601)).toBe(600);
    expect(dueWarning(300, 301)).toBe(300);
    expect(dueWarning(299, 300)).toBeNull();
  });
});
