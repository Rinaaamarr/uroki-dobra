import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const u = process.env.URL || "http://127.0.0.1:3000/";
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(6000);
  await p.addInitScript(() => {
    window.shown = false;
    new MutationObserver(() => {
      if (document.querySelector("#arrival.show")) window.shown = true;
    }).observe(document, { subtree: true, attributes: true, childList: true });
  });
  for (let i = 0; i < 2; i++) {
    await p.goto(u);
    await p.locator(".together").evaluate((i) => i.decode());
    console.log(
      "load",
      i,
      await p.evaluate(() => [
        window.shown,
        ...performance
          .getEntriesByType("resource")
          .filter((r) => r.name.includes("heart"))
          .map((r) => [r.name, r.transferSize, r.duration]),
      ]),
    );
  }
  await p.route("**/heart-*", async (r) => {
    await new Promise((resolve) => setTimeout(resolve, 3300));
    await r.abort();
  });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector("#arrival.show");
  await p.screenshot({ path: "work/check/loading.png" });
  await p.waitForSelector("#arrival", { state: "detached", timeout: 3000 });
  await p.locator(".hero .primary").click();
  await p.evaluate(() => localStorage.setItem("uroki.v2", "{"));
  await p.goto(u + "#class");
  await p.reload();
  await p.locator(".grade").first().press("Enter");
  await p.locator(".lessonCard a").first().press("Enter");
  await p.locator(".controls .primary").waitFor();
  await p.keyboard.press("ArrowRight");
  await p.locator(".choices button").first().press("Space");
  await p.keyboard.press("ArrowRight");
  await p.getByText("Расстроенный друг").waitFor();
  await p.keyboard.press("ArrowLeft");
  await p.locator(".toolbar button").last().click();
  await p.waitForSelector(".cinema");
  console.log(
    "fullscreen",
    await p.evaluate(() => !!document.fullscreenElement),
  );
  await p.keyboard.press("Escape");
  await p.waitForSelector(".cinema", { state: "detached" });
  await p.reload();
  await p.waitForSelector(".choices [aria-pressed=true]");
  await p.locator(".toolbar a").click();
  await p.locator(".back").click();
  await p.waitForSelector(".hero");
  assert.equal(await p.locator(".resume").count(), 0);
  await p.click(".hero .primary");
  await p.click(".grade");
  assert.equal(await p.locator("dialog").count(), 0);
  await p.waitForSelector(".hub");
  const lesson = await p.evaluate(() => JSON.parse(localStorage["uroki.v2"]));
  assert.equal(lesson.current, -1);
  assert.ok(
    lesson.tasks.every((t) => !t.step && t.answers.every((v) => v === -1)),
  );
  console.log("preloader, fallback, storage, keyboard and reset OK");
} finally {
  await b.close();
}
