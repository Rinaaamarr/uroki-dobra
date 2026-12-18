import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const root = process.env.URL || "http://localhost:5173/";

try {
  for (const [width, height] of [
    [390, 844],
    [1366, 768],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(10000);
    await page.goto(root);
    for (const [id, label] of [
      ["lessons", "О заданиях"],
      ["guide", "Учителям"],
    ]) {
      if (width < 901) await page.click(".burger");
      const link = page
        .locator("header nav")
        .getByRole("link", { name: label });
      await link.click();
      await page.waitForURL("**/#" + id);
      await page.waitForSelector(id === "lessons" ? "#lessons" : ".guide");
      if (id === "lessons") {
        const sources = await page
          .locator(".grades img, .lessons img")
          .evaluateAll((images) => images.map((i) => i.src));
        assert.equal(new Set(sources).size, 5);
      }
    }
    await page.click(".guide .primary");
    await page.locator(".grade").last().click();
    for (const n of [0, 1]) {
      await page.locator(".lessonCard a").nth(n).click();
      await page.click(".controls .primary");
      await page.waitForSelector(".choices");
      const explanation = page.locator(".response .explanation");
      assert.equal(await explanation.count(), 0);
      let previous = "";
      for (const button of await page.locator(".choices button").all()) {
        await button.press("Enter");
        await page.waitForSelector(".follow p");
        assert.equal(await button.getAttribute("aria-pressed"), "true");
        const text = await explanation.locator("p").first().innerText();
        assert.ok(text && text !== previous);
        previous = text;
      }
      await page.click(".toolbar a");
    }
    console.log(width, "OK");
    await page.close();
  }
} finally {
  await browser.close();
}
