import { describe, expect, it } from "vitest";
import { decideAccess } from "@/features/billing/access";
import { parseSettings } from "@/features/settings/schema";

const base = { enforced: true, isStaff: false, signedUpAt: "2027-01-01T00:00:00Z", trialDays: 7, paidUntil: null };

describe("access", () => {
  it("gives the trial for seven days, then locks", () => {
    expect(decideAccess({ ...base, now: new Date("2027-01-07T23:00:00Z") }).reason).toBe("trial");
    expect(decideAccess({ ...base, now: new Date("2027-01-08T00:00:01Z") }).pro).toBe(false);
  });
  it("opens for paid users and when charging is off", () => {
    const now = new Date("2027-03-01T00:00:00Z");
    expect(decideAccess({ ...base, now, paidUntil: "2027-12-01T00:00:00Z" }).reason).toBe("paid");
    expect(decideAccess({ ...base, now, enforced: false }).pro).toBe(true);
  });
  it("rejects a silly price", () => {
    expect(parseSettings({ priceNaira: "-5" }).priceNaira).toBe(5000);
    expect(parseSettings({ priceNaira: "3500" }).priceNaira).toBe(3500);
  });
});
