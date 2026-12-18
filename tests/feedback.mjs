import { junior, senior, matches, feedbackTitles } from "../src/content.ts";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("work/check", { recursive: true });
import { chromium } from "playwright-core";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [1280, 800],
    [1440, 900],
  ]) {
    let errors = [];
    for (const [age, n] of [
      [1, 1],
      [1, 0],
      [0, 0],
    ]) {
      const p = await b.newPage({
        hasTouch: true,
        viewport: { width, height },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(9000);
      await p.goto((process.env.URL || "http://localhost:5173/") + "#class");
      await p.locator(".grade").nth(age).click();
      await p.locator(".lessonCard a").nth(n).click();
      await p.click(".toolbar button:nth-of-type(2)");
      await p.waitForSelector(".cinema");
      await p.click(".controls .primary");
      for (let i = 0; i < 5; i++) {
        await p.waitForSelector(".choices");
        await p.evaluate(async () => {
          await document.fonts.ready;
          await document.querySelector(".caseArt img").decode();
        });
        for (let j = 0; j < 3; j++) {
          const button = p.locator(".choices button").nth(j);
          if (width === 1366) await button.tap();
          else await button.click();
          await p.waitForSelector(".follow");
          const row = (n ? matches : age ? senior : junior)[i];
          const [, text, tone] = row[5][j];
          assert.equal(await button.getAttribute("aria-pressed"), "true");
          assert.equal(
            (await p.locator(".explanation strong").textContent()).trim(),
            feedbackTitles[tone],
          );
          assert.equal(
            await p.locator(".explanation p").first().textContent(),
            text,
          );
          assert.equal(await p.locator(".follow p").textContent(), row[4]);
          if (!age && i === 4 && !j)
            await p.screenshot({ path: "work/check/" + width + "-hint.png" });
          const h = await p.evaluate(
            () => document.documentElement.scrollHeight - innerHeight,
          );
          if (h > 1) errors.push([age, n, i, j, h]);
        }
        await p.locator(".controls .primary").evaluate((el) => el.click());
      }
      await p.close();
    }
    console.log(width, JSON.stringify(errors));
    if (errors.length) process.exitCode = 1;
  }
} finally {
  await b.close();
}
