import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const u = process.env.URL || "http://localhost:5173/";
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(8000);
  let problems = [];
  p.on("pageerror", (e) => problems.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) problems.push(r.url());
  });
  const check = async (hash, selector) => {
    await p.goto(u + "#" + hash);
    await p.reload();
    await p.locator(selector).first().waitFor();
    const tiny = await p.evaluate(() =>
      Array.from(document.querySelectorAll("button,a,input"))
        .filter(
          (e) => e.offsetWidth && Math.min(e.offsetWidth, e.offsetHeight) < 24,
        )
        .map((e) => [e.textContent, e.offsetWidth, e.offsetHeight]),
    );
    if (tiny.length) console.log(hash, tiny);
  };
  await check("nonsense", ".hero");
  assert.equal(new URL(p.url()).hash, "#home");
  await check("guide", ".guide");
  await check("play2", ".grade");
  await p.locator(".grade").last().tap();
  await p.waitForSelector(".hub");
  await check("board", ".hub");
  await check("catalog", ".hub");
  for (let i = 0; i < 3; i++) {
    await check("play" + i, ".brief");
    await p.locator(".controls .primary").tap();
    if (i === 2) {
      await p.locator(".own").tap();
      await p.waitForSelector("dialog input:focus");
      await p.keyboard.press("Escape");
      await p.waitForSelector(".own:focus");
    } else {
      await p.locator(".choices button").first().tap();
      await p.waitForSelector(".follow");
    }
  }
  await check("finish", ".finish");
  await p.evaluate(() =>
    localStorage.setItem(
      "uroki.v2",
      JSON.stringify({ version: 1, grade: "5–7" }),
    ),
  );
  await check("catalog", ".grade");
  await p.locator(".grade").first().press("Enter");
  await p.waitForSelector(".hub");
  await p.keyboard.press("Tab");
  assert(
    await p.evaluate(
      () =>
        document.activeElement.matches(":focus-visible") &&
        getComputedStyle(document.activeElement).outlineStyle !== "none",
    ),
  );
  assert.deepEqual(problems, []);
  console.log("Direct access, keyboard, touch and legacy state OK");
} finally {
  await b.close();
}
