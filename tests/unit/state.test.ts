import { describe, expect, it } from "vitest";
import {
  canAcceptAnswer,
  canPerform,
  isTerminal,
  nextStatus,
} from "@/lib/exam/state";

describe("attempt state machine", () => {
  it("moves created to active on start", () => {
    expect(nextStatus("created", "start")).toBe("active");
  });

  it("moves active to submitted on submit", () => {
    expect(nextStatus("active", "submit")).toBe("submitted");
  });

  it("moves active to expired on expire", () => {
    expect(nextStatus("active", "expire")).toBe("expired");
  });

  it("does not allow submit twice", () => {
    expect(canPerform("submitted", "submit")).toBe(false);
    expect(nextStatus("submitted", "submit")).toBe("submitted");
  });

  it("does not allow answers after submit or expiry", () => {
    expect(canPerform("submitted", "answer")).toBe(false);
    expect(canPerform("expired", "answer")).toBe(false);
  });

  it("treats submitted, expired and abandoned as terminal", () => {
    expect(isTerminal("submitted")).toBe(true);
    expect(isTerminal("expired")).toBe(true);
    expect(isTerminal("abandoned")).toBe(true);
    expect(isTerminal("active")).toBe(false);
  });

  it("rejects answers after the server expiry, with a grace window", () => {
    const expiresAt = new Date("2027-03-01T12:00:00Z");
    const before = new Date("2027-03-01T11:59:50Z");
    const afterGrace = new Date("2027-03-01T12:00:40Z");

    expect(canAcceptAnswer("active", expiresAt, before, 30)).toBe(true);
    expect(canAcceptAnswer("active", expiresAt, afterGrace, 30)).toBe(false);
    expect(canAcceptAnswer("submitted", expiresAt, before, 30)).toBe(false);
  });
});
