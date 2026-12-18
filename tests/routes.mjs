import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const url = process.env.URL || "http://127.0.0.1:3000/";
  p.setDefaultTimeout(5000);
  const click = (s) => p.locator(s).first().click(),
    next = () => click(".controls .primary");
  await p.goto(url);
  await click(".how");
  await p.waitForURL("**/#how");
  await click(".exercise button");
  await click("dialog a");
  await click(".grade");
  await p.locator(".lessonCard a").last().click();
  await next();
  for (let i = 0; i < 3; i++) {
    if (i < 2) await click(".note");
    const proposal = ["Птицам", "Безопасное гнездо", "Сделать скворечник"][i];
    await click(".own");
    assert.equal(await p.inputValue("dialog input"), "");
    assert.ok(await p.locator("dialog .primary").isDisabled());
    await p.fill("dialog input", proposal);
    await click("dialog .primary");
    if (i < 2) {
      await click(".own");
      assert.equal(await p.inputValue("dialog input"), proposal);
      await p.fill("dialog input", "Отменить правку");
      await p.keyboard.press("Escape");
      assert.equal(await p.locator(".own strong").textContent(), proposal);
    }
    await next();
  }
  await click(".note");
  await next();
  await p.reload();
  await p.getByText("Птицам", { exact: false }).first().waitFor();
  await next();
  await next();
  await click('.brief a[href="#board"]');
  await p.waitForSelector(".artifact");
  await p.getByText("Изменить план").click();
  await p.waitForSelector(".board1");
  for (let i = 0; i < 4; i++) await next();
  await next();
  await click(".brief a");
  await p.getByText("Новое дело").click();
  await click("dialog button.primary");
  await p.waitForSelector(".brief");
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage["uroki.v2"]).plan.who),
    "",
  );
  await click(".toolbar a");
  await p.locator(".lessonCard a").nth(1).click();
  await next();
  await click(".flash");
  await next();
  await next();
  await click(".controls a");
  await p.waitForURL("**/#play2");
  await click(".toolbar a");
  await click(".hubBottom a:last-child");
  await click(".finish a.primary");
  await p.waitForSelector(".player");
  console.log(
    "Independent start, form, board reopening, edit, recreate, next and continue OK",
  );
} finally {
  await b.close();
}
