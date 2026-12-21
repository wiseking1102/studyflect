import { describe, expect, it } from "vitest";
import { rateLimit } from "@/lib/security/rate-limit";
import { LANDING_SAMPLE } from "@/features/questions/sample";

describe("rateLimit", () => {
  it("allows up to the limit, then blocks until the window resets", () => {
    const start = 1_000_000;
    expect(rateLimit("k", 2, 1000, start).allowed).toBe(true);
    expect(rateLimit("k", 2, 1000, start + 10).allowed).toBe(true);
    const blocked = rateLimit("k", 2, 1000, start + 20);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(rateLimit("k", 2, 1000, start + 1001).allowed).toBe(true);
  });

  it("keeps separate buckets per key", () => {
    expect(rateLimit("a", 1, 1000, 5).allowed).toBe(true);
    expect(rateLimit("b", 1, 1000, 5).allowed).toBe(true);
  });
});

describe("landing sample question", () => {
  it("has exactly one correct option and is labelled SAMPLE", () => {
    expect(LANDING_SAMPLE.label).toBe("SAMPLE");
    expect(LANDING_SAMPLE.options.filter((option) => option.correct)).toHaveLength(1);
    expect(LANDING_SAMPLE.options).toHaveLength(4);
  });
});
