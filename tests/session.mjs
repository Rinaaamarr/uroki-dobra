import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [360, 1366]) {
    const p = await b.newPage({
      viewport: { width, height: width === 360 ? 800 : 768 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(10000);
    const root = process.env.URL || "http://localhost:5173/";
    const state = () => p.evaluate(() => JSON.parse(localStorage["uroki.v2"]));
    await p.goto(root);
    await p.waitForSelector(".hero");
    const home = () => p.locator("main").innerText();
    const clean = await home();
    await p.click(".hero .primary");
    await p.click(".grade");
    await p.click('[href="#play2"]');
    await p.click(".controls .primary");
    await p.click(".note");
    await p.reload();
    await p.waitForSelector(".note[aria-pressed=true]");
    const draft = await state();
    await p.click(".toolbar a");
    await p.click('[href="#finish"]');
    await p.waitForSelector(".finish");
    assert.equal(await p.locator('.finish [href="#board"]').count(), 0);
    await p.goto(root + "#home");
    await p.waitForSelector(".hero");
    assert.equal(await home(), clean);
    assert.deepEqual((await state()).plan, draft.plan);
    await p.click(".hero .primary");
    await p.click(".grade");
    await p.waitForSelector(".hub");
    assert.equal(await p.locator("dialog").count(), 0);
    assert.equal((await state()).plan.who, "");
    await p.click('.lessonCard [href="#play2"]');
    await p.click(".controls .primary");
    await p.click(".note");
    await p.click(".toolbar a");
    await p.click(".hubTitle a");
    await p.click(".grade.leafBg");
    await p.waitForSelector(".hub");
    assert.equal((await state()).grade, "5–7");
    assert.equal(await p.locator("dialog").count(), 0);
    await p.goto(root + "#finish");
    await p.click(".finish button");
    await p.waitForSelector(".hero");
    await p.reload();
    await p.waitForSelector(".hero");
    assert.equal(await home(), clean);
    assert.equal((await state()).ended, true);
    await p.goto(root + "#play2");
    await p.waitForSelector(".grade");
    await p.click(".grade");
    await p.waitForSelector(".shelf");
    assert.equal((await state()).plan.who, "");
    assert.equal((await state()).ended, false);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await b.close();
}
