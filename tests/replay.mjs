import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(7500);
  const click = (s) => p.locator(s).first().click(),
    read = () => p.evaluate(() => JSON.parse(localStorage["uroki.v2"]));
  await p.goto((process.env.URL || "http://localhost:5173/") + "#class");
  await click(".grade");
  await p.waitForSelector(".hub");
  await p.evaluate(() => {
    const s = JSON.parse(localStorage["uroki.v2"]);
    s.current = 2;
    s.tasks[2].done = true;
    s.tasks[2].step = 7;
    s.tasks[0].answers[0] = 1;
    s.tasks[0].step = 1;
    s.plan = {
      who: "Школе",
      need: "Нужны растения",
      title: "Сад в классе",
      roles: ["Организаторы"],
      ideas: ["Собрать семена и посадить цветы"],
      result: "Цветы в классе",
    };
    localStorage["uroki.v2"] = JSON.stringify(s);
  });
  await p.reload();
  const saved = await read();
  await click('.hubBottom [href="#board"]');
  await p.waitForSelector(".poster");
  assert.equal(await p.locator(".poster h2").textContent(), saved.plan.title);
  assert.deepEqual(await read(), saved);
  await click('.artifact [href="#catalog"]');
  await click('.lessonCard [href="#play2"]');
  assert.equal(await p.locator("dialog").count(), 0);
  await p.waitForSelector(".brief");
  const reset = await read();
  assert.deepEqual(reset.plan.ideas, []);
  assert.deepEqual(reset.tasks[0], saved.tasks[0]);
  console.log(
    "Board view preserves data. Direct replay resets only the chosen exercise.",
  );
} finally {
  await browser.close();
}
