import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const u = process.env.URL || "http://localhost:5173/";
mkdirSync("work/polish", { recursive: true });
const issues = [];
async function run([width, height]) {
  const p = await b.newPage({
    viewport: { width, height },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(7500);
  p.on("pageerror", (e) => issues.push(e.message));
  const click = (s) => p.locator(s).first().click(),
    wait = (s) => p.locator(s).first().waitFor();
  async function snap(tag) {
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((el) => el.clientWidth)
          .map((el) => {
            el.loading = "eager";
            return el.decode();
          }),
      );
    });
    const errors = await p.evaluate(() => {
      const errors = [];
      const d = document.querySelector("dialog[open]");
      if (document.documentElement.scrollWidth > innerWidth)
        errors.push("horizontal overflow");
      if (
        document.querySelector(".player") &&
        innerWidth >= 1280 &&
        document.documentElement.scrollHeight > innerHeight + 1
      )
        errors.push(document.documentElement.scrollHeight);
      if (d) {
        const box = d.getBoundingClientRect();
        if (
          box.top < 0 ||
          box.left < 0 ||
          box.bottom > innerHeight ||
          box.right > innerWidth ||
          d.scrollWidth > d.clientWidth
        )
          errors.push("dialog overflow");
        const boxes = [
          ...d.querySelectorAll("h2,h3,p,button,a,label,small"),
        ].map((e) => e.getBoundingClientRect());
        for (const [i, a] of boxes.entries())
          for (const c of boxes.slice(i + 1))
            if (
              Math.min(a.right, c.right) > Math.max(a.left, c.left) + 1 &&
              Math.min(a.bottom, c.bottom) > Math.max(a.top, c.top) + 1
            )
              errors.push("overlap");
      }
      return errors;
    });
    if (errors.length) issues.push([width, tag, errors]);
    await p.screenshot({
      path: "work/polish/" + width + "-" + tag + ".jpg",
      quality: 82,
      fullPage: false,
    });
  }
  async function modal(sel, name) {
    const trigger = p.locator(sel).first();
    const before = await p.evaluate(() => localStorage["uroki.v2"]);
    await trigger.click();
    await wait("dialog[open]");
    await snap(name);
    for (const key of ["Tab", "Tab", "Tab", "Tab", "Shift+Tab"]) {
      await p.keyboard.press(key);
      assert.ok(
        await p.evaluate(() => !!document.activeElement.closest("dialog")),
      );
    }
    await p.keyboard.press("Escape");
    await p.waitForSelector("dialog", { state: "detached" });
    assert.ok(
      await trigger.evaluate((e) => document.activeElement === e),
      name,
    );
    assert.equal(await p.evaluate(() => localStorage["uroki.v2"]), before);
  }
  await p.goto(u);
  await wait(".hero");
  for (let i = 1; i <= 3; i++)
    await modal(".exercise:nth-child(" + i + ") button", "detail" + i);
  await click(".hero .primary");
  await click(".grade");
  await click(".lessonCard a");
  await click(".toolbar a");
  await click(".hubTitle .btn");
  await click(".grade.leafBg");
  await wait(".shelf");
  await snap("catalog");
  await click(".lessonCard a");
  await click(".controls .primary");
  await wait(".choices");
  await snap("support");
  await click(".choices button");
  await modal(".toolbar button", "restart");
  await click(".toolbar a");
  await click(".hubTitle .btn");
  await click(".grade.sunBg");
  await wait(".shelf");
  assert.equal(await p.locator("dialog").count(), 0);
  await click(".back");
  await click(".hero .primary");
  await click(".grade.leafBg");
  await wait(".shelf");
  assert.equal(await p.locator("dialog").count(), 0);
  await click('[href="#play2"]');
  await click(".controls .primary");
  for (let i = 1; i <= 3; i++) {
    await modal(".own", "custom" + i);
    await click(".note");
    if (i !== 3) await click(".controls .primary");
  }
  await modal(".ideas button", "edit");
  await click(".controls .primary");
  await click(".note");
  await click(".controls .primary");
  await click(".toolbar a");
  await click('.hubBottom [href="#board"]');
  await modal(".artifact .row button:last-of-type", "newBoard");
  for (let n = 0; n < 3; n++) {
    await p.evaluate((n) => {
      const s = JSON.parse(localStorage["uroki.v2"]);
      s.tasks[n].step = 6;
      localStorage["uroki.v2"] = JSON.stringify(s);
      history.replaceState(null, "", "#play" + n);
    }, n);
    await p.reload();
    await wait(".talk");
    if (width >= 1280) await click(".toolbar button:last-of-type");
    await snap("talk" + n);
    await click(".controls .primary");
    await click('.brief [href="#finish"]');
    await wait(".finish");
    assert.equal(await p.locator(".reflections p").count(), n + 2);
    await snap("final" + n);
  }
  console.log("done", width, issues);
  await p.close();
}
try {
  const sizes = [
    [1366, 768],
    [360, 800],
    [768, 1024],
    [1024, 768],
    [390, 844],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ];
  for (let j = 0; j < sizes.length; j += 2)
    await Promise.all(sizes.slice(j, j + 2).map(run));
  console.log(issues);
  assert.equal(issues.length, 0);
} finally {
  await b.close();
}
