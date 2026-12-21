import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("landing page", () => {
  test("shows the promise and the sample question", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Practise like it is exam day",
    );
    await expect(
      page.getByRole("heading", { name: "Try one question now, before you sign up" }),
    ).toBeVisible();
    await expect(page.getByText("SAMPLE").first()).toBeVisible();
  });

  test("answer a sample option and see feedback stages", async ({ page }) => {
    await page.goto("/");
    const optionB = page.getByRole("button", { name: "is", exact: false }).first();
    await optionB.click();
    await expect(page.getByText("Correct. Stage 2 explains")).toBeVisible();
    await expect(page.getByText("2. See why each option is right or wrong")).toBeVisible();
  });

  test("no horizontal scroll at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });

  test("reduced motion removes sticky sample", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const position = await page
      .locator(".signature-sticky")
      .first()
      .evaluate((element) => getComputedStyle(element).position);
    expect(position).toBe("static");
  });

  test("has no serious or critical axe findings", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical",
    );
    expect(serious).toEqual([]);
  });
});

test.describe("font coverage", () => {
  test("Inter is loaded for naira sign, dotted letters and hooked letters", async ({
    page,
  }) => {
    await page.goto("/");
    const result = await page.evaluate(async () => {
      const glyphs = "₦ ẹ ọ ṣ ị ụ ṅ ɓ ɗ ƙ";
      const sample = document.createElement("span");
      sample.textContent = glyphs;
      sample.style.fontFamily = "var(--font-inter)";
      sample.style.fontSize = "32px";
      sample.style.position = "fixed";
      sample.style.visibility = "hidden";
      document.body.appendChild(sample);

      await document.fonts.ready;

      const family = getComputedStyle(sample).fontFamily.split(",")[0].trim();
      const loaded = document.fonts.check(`32px ${family}`, glyphs);

      // Compare width against a generic fallback. A different width proves the
      // browser used the webfont for these glyphs.
      sample.style.fontFamily = "monospace";
      const fallbackWidth = sample.getBoundingClientRect().width;
      sample.style.fontFamily = "var(--font-inter)";
      const webfontWidth = sample.getBoundingClientRect().width;

      sample.remove();
      return { loaded, fallbackWidth, webfontWidth };
    });

    expect(result.loaded).toBe(true);
    expect(result.webfontWidth).not.toBe(result.fallbackWidth);
  });
});
