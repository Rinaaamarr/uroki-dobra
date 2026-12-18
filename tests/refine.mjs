import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const root = process.env.URL || "http://localhost:5173/";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
mkdirSync("work/refine", { recursive: true });
const issues = [];
async function check([width, height]) {
  const p = await b.newPage({
    viewport: { width, height },
    reducedMotion: width === 390 ? "no-preference" : "reduce",
  });
  p.setDefaultTimeout(12000);
  const click = (s) => p.locator(s).first().click(),
    wait = (s) => p.locator(s).first().waitFor(),
    session = () => p.evaluate(() => JSON.parse(localStorage["uroki.v2"]));
  async function capture(tag) {
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((el) => el.offsetWidth)
          .map((el) => {
            el.loading = "eager";
            return el.decode();
          }),
      );
    });
    const fails = await p.evaluate(() => {
      const errors = [];
      const rect = (e) => e.getBoundingClientRect();
      const hits = (r, s) =>
        Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1 &&
        Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1;
      if (document.documentElement.scrollWidth > innerWidth)
        errors.push("horizontal overflow");
      for (const e of document.querySelectorAll(".grade")) {
        const img = e.querySelector("img");
        const a = rect(e),
          r = rect(img);
        if (
          !img.naturalWidth ||
          r.width < 50 ||
          r.left < a.left ||
          r.right > a.right ||
          r.bottom > a.bottom
        )
          errors.push("age image");
        for (const t of e.querySelectorAll("b,strong,span")) {
          const range = document.createRange();
          range.selectNodeContents(t);
          if ([...range.getClientRects()].some((x) => hits(x, r)))
            errors.push("grade collision " + t.innerText);
        }
      }
      for (const svg of document.querySelectorAll(".ink")) {
        if (
          svg.getAttribute("aria-hidden") !== "true" ||
          getComputedStyle(svg).pointerEvents !== "none"
        )
          errors.push("svg");
        for (const el of document.querySelectorAll("a,button,input")) {
          if (!el.contains(svg) && hits(rect(el), rect(svg)))
            errors.push("control collision " + el.innerText);
        }
      }
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      let node;
      while ((node = walker.nextNode())) {
        if (!node.parentElement.offsetWidth) continue;
        for (const m of node.data.matchAll(
          /(?:^|\s)(в|к|с|у|о|и|а|но|на|по|за|из|от|до|для|или|об|под|со|во|при|не|без)\s+(?=\S)/gi,
        )) {
          const range = document.createRange(),
            end = m.index + m[0].length;
          range.setStart(node, m.index + m[0].search(/\S/));
          range.setEnd(node, end + 1);
          if (range.getClientRects().length > 1)
            errors.push("wrap " + node.data.slice(m.index, m.index + 36));
        }
      }
      return errors;
    });
    if (fails.length) issues.push([width, tag, ...fails]);
    await p.screenshot({
      path: "work/refine/" + width + "-" + tag + ".jpg",
      quality: 84,
      fullPage: true,
    });
  }
  await p.goto(root);
  await wait(".hero");
  await capture("home");
  await click(".hero .primary");
  await wait(".selection");
  await capture("grades");
  await p.locator(".grade").last().press("Enter");
  await wait(".hub");
  assert.equal((await session()).grade, "5–7");
  await click(".lessonCard a");
  await click(".controls .primary");
  await click(".choices button");
  await wait('.choices [aria-pressed="true"] .lucide-check');
  await wait(".explanation .ink-violet");
  assert.doesNotMatch(
    await p.locator(".response").innerText(),
    /Обсудим вместе/,
  );
  await capture("answer");
  await click(".toolbar a");
  await click(".hubTitle a");
  await click(".grade.leafBg");
  await wait(".hub");
  assert.equal((await session()).tasks[0].answers[0], -1);
  assert.equal(await p.locator("dialog").count(), 0);
  await click(".lessonCard a");
  await click(".controls .primary");
  await click(".choices button");
  await click(".toolbar a");
  await click(".hubTitle a");
  await click(".grade.sunBg");
  await wait(".hub");
  assert.equal((await session()).grade, "1–4");
  await p.evaluate(() => {
    let s = JSON.parse(localStorage["uroki.v2"]);
    s.tasks[0].done = true;
    s.tasks[0].step = 7;
    s.tasks[1].step = 1;
    localStorage["uroki.v2"] = JSON.stringify(s);
  });
  await p.reload();
  await wait(".hub");
  await p.mouse.move(0, 0);
  await capture("catalog");
  const button = p.locator(".lessonCard a").first();
  if (width === 1366) {
    await button.hover();
    const bg = () =>
      button.evaluate((e) => getComputedStyle(e).backgroundColor);
    assert.equal(await bg(), "rgb(57, 59, 64)");
    await p.mouse.down();
    assert.equal(await bg(), "rgb(14, 15, 16)");
    await p.mouse.move(0, 0);
    await p.mouse.up();
    await p.keyboard.press("Tab");
    await p.keyboard.press("Shift+Tab");
    assert.ok(
      await button.evaluate(
        (e) =>
          e.matches(":focus-visible") &&
          getComputedStyle(e).outlineStyle !== "none",
      ),
    );
  }
  assert.doesNotMatch(
    await p.locator(".shelf").innerText(),
    /пройдено|в процессе|не начато|открыть|продолжить/i,
  );
  for (const a of await p.locator(".lessonCard a").all()) {
    assert.equal((await a.innerText()).trim(), "Начать упражнение");
    assert.equal(
      await a.evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgb(32, 33, 36)",
    );
  }
  await click(".lessonCard a");
  assert.equal(await p.locator("dialog").count(), 0);
  await wait(".brief");
  assert.equal((await session()).tasks[0].step, 0);
  await click(".controls .primary");
  assert.equal(await p.locator(".controls .primary").isDisabled(), true);
  await click(".toolbar a");
  await click('[href="#play1"]');
  await click(".flash");
  await wait(".explanation .ink-violet");
  await capture("reveal");
  await click(".toolbar a");
  await click('[href="#play2"]');
  for (let i = 0; i < 3; i++) {
    await click(".controls .primary");
    await click(".note");
  }
  await wait('.board3 .note[aria-pressed="true"]');
  assert.equal(await p.locator(".note.own").count(), 1);
  assert.equal(await p.locator(".under,.ink-circle").count(), 0);
  await click(".own");
  await wait("dialog input");
  assert.equal(await p.locator("dialog input").inputValue(), "");
  await p.keyboard.press("Escape");
  await capture("ideas");
  await click(".toolbar a");
  await click(".hubBottom a");
  await wait(".guide");
  await capture("guide");
  console.log(width, JSON.stringify(issues.filter((x) => x[0] === width)));
  await p.close();
}
try {
  const sizes = [
    [360, 800],
    [1366, 768],
    [768, 1024],
    [1024, 768],
    [390, 844],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ];
  for (let i = 0; i < sizes.length; i += 2)
    await Promise.all(sizes.slice(i, i + 2).map(check));
  assert.deepEqual(issues, []);
} finally {
  await b.close();
}
