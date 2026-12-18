import { chromium } from "playwright-core";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("work/check", { recursive: true });
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const issues = [];
const sizes = [
  [1366, 768],
  [360, 800],
  [768, 1024],
  [1024, 768],
  [1920, 1080],
  [390, 844],
  [1280, 800],
  [1440, 900],
];
const url = process.env.URL || "http://localhost:5173/";
async function test([width, height]) {
  const c = await b.newContext({
      viewport: { width, height },
      reducedMotion: "reduce",
    }),
    p = await c.newPage();
  const click = async (s) => p.locator(s).first().click(),
    next = () => click(".controls .primary"),
    wait = (s) => p.locator(s).first().waitFor();
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => issues.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text());
  });
  await p.goto(url);
  await wait(".hero");
  await p.locator(".together").evaluate((i) => i.decode());
  console.log(
    width,
    await p
      .locator(".together")
      .evaluate((i) => [
        i.currentSrc,
        Math.round(performance.getEntriesByName(i.currentSrc)[0].duration),
      ]),
  );
  async function shot(name, axe = false) {
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((i) => i.clientWidth)
          .map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
      );
    });
    const [w, h] = await p.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
    ]);
    if (
      w > width ||
      (width >= 1280 && h > height + 1 && (await p.locator(".player").count()))
    )
      issues.push([width, name, w, h]);
    if (!name.startsWith("_"))
      await p.screenshot({
        timeout: 20000,
        path: "work/check/" + width + "-" + name + ".png",
        fullPage: true,
      });
    if (axe && [1366, 360].includes(width)) {
      const v = (await new AxeBuilder({ page: p }).analyze()).violations;
      if (v.length)
        issues.push([width, name, v.map((x) => [x.id, x.nodes[0].target])]);
    }
  }
  await shot("home", true);
  if (width < 901) {
    await click(".burger");
    await p.keyboard.press("Escape");
    await click(".burger");
    await click(".open a");
    await p.waitForURL("**/#about");
  }
  await click(".teachers button");
  await wait(".guide");
  await shot("guide", true);
  if (width === 1366) await p.pdf({ path: "work/check/guide.pdf" });
  await click(".guide .primary");
  await wait(".grade");
  await shot("class");
  for (const age of [0, 1]) {
    await p.locator(".grade").nth(age).click();
    await wait(".shelf");
    assert.equal(await p.locator("dialog").count(), 0);
    await shot("catalog" + age, true);
    for (let n = 0; n < 3; n++) {
      await p.locator(".lessonCard a").nth(n).click();
      await wait(".brief");
      if ([1366, 1920].includes(width)) {
        await click(".toolbar button:nth-of-type(2)");
        await wait(".cinema");
      }
      await shot("intro" + age + n);
      await next();
      if (n === 0 || (n === 1 && age)) {
        for (let j = 0; j < 5; j++) {
          await click(".choices button");
          await p.locator(".choices button").last().click();
          await shot((j ? "_" : "") + "answer" + age + n + j, j === 0);
          if (!j && !n && !age) {
            await click(".controls .secondary");
            await next();
            await wait(".choices [aria-pressed=true]");
            await p.keyboard.press("Escape");
            await click(".toolbar button");
            await click("dialog .primary");
            await wait(".brief");
            await next();
            assert.equal(
              await p.locator(".choices [aria-pressed=true]").count(),
              0,
            );
            await click(".choices button");
            await p.reload();
            await wait(".choices [aria-pressed=true]");
            if (width >= 1280) await click(".toolbar button:nth-of-type(2)");
          }
          await next();
        }
      } else if (n === 1) {
        for (let j = 0; j < 7; j++) await click(".example button");
        await p.reload();
        await wait(".flash");
        assert.equal(await p.locator(".flash svg").count(), 7);
        await shot("cards", true);
        await next();
      } else {
        await shot("who" + age, true);
        await click(".note");
        await next();
        await click(".note");
        await next();
        await click(".own");
        await p.fill("dialog input", "Плакат");
        await click("dialog .primary");
        await click(".ideas button");
        await p.fill("dialog input", "Создать плакат");
        await click("dialog .primary");
        await click(".note");
        await click(".ideas div:last-child button:last-child");
        await click(".note");
        await p.locator(".note").nth(1).click();
        await shot("ideas" + age, true);
        await next();
        await click(".note");
        await p.fill(".customize input:first-of-type >> nth=0", "Почта дружбы");
        await shot("roles" + age, true);
        await next();
        await wait(".poster");
        await shot("poster" + age, true);
        assert.equal(await p.locator(".board .lucide-printer").count(), 0);
        await next();
      }
      await wait(".brief");
      await next();
      await wait(".brief .row");
      await shot("summary" + age + n);
      await click('.brief [href="#catalog"]');
      await wait(".shelf");
    }
    await click('[href="#board"]');
    await wait(".artifact");
    await shot("board", true);
    await wait(".artifact .lucide-printer");
    if (width === 1366) await p.pdf({ path: "work/check/plan.pdf" });
    await click('.artifact [href="#catalog"]');
    await click(".hubBottom a:last-child");
    await wait(".finish");
    await shot("finish", true);
    assert.equal(await p.locator('.finish a[href="#board"]').count(), 0);
    await click(".finish button");
    await wait(".hero");
    const ended = await p.evaluate(() => JSON.parse(localStorage["uroki.v2"]));
    assert.ok(ended.ended && ended.current === -1 && !ended.grade);
    assert.equal(await p.locator(".resume").count(), 0);
    await click(".hero .primary");
    await wait(".grade");
  }
  await c.close();
  console.log("done", width, JSON.stringify(issues));
}
try {
  for (let i = 0; i < sizes.length; i += 3)
    await Promise.all(sizes.slice(i, i + 3).map(test));
  assert.equal(issues.length, 0);
} finally {
  await b.close();
}
