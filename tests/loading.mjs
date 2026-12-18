import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("work/check", { recursive: true });
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const c = await p.context().newCDPSession(p);
  await c.send("Network.enable");
  await p.addInitScript(() => {
    window.m = { cls: 0 };
    for (const type of ["largest-contentful-paint", "layout-shift"]) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (type === "layout-shift") {
            if (!entry.hadRecentInput) m.cls += entry.value;
          } else {
            m.lcp = entry.startTime;
            m.element = entry.element?.className;
          }
        }
      }).observe({ type, buffered: true });
    }
    new MutationObserver(() => {
      const a = document.querySelector("#arrival");
      if (a?.classList.contains("show"))
        m.shown ??= Math.round(performance.now());
      if (!a && m.shown) m.gone ??= Math.round(performance.now());
      const hero = document.querySelector(".hero");
      if (hero && !m.hero) {
        m.hero = Math.round(performance.now());
        hero
          .querySelector(".together")
          .decode()
          .then(
            () => (m.decoded = Math.round(performance.now())),
            () => {},
          );
      }
    }).observe(document, { subtree: true, attributes: true, childList: true });
  });
  const errors = [];
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("requestfailed", (r) => {
    if (!r.url().includes("heart-")) errors.push(r.url());
  });
  for (const mode of [
    "cold",
    "repeat",
    "disabled",
    "slow",
    "failure",
    "timeout",
  ]) {
    if (mode === "disabled")
      await c.send("Network.setCacheDisabled", { cacheDisabled: true });
    const slow = mode === "slow";
    await c.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: slow ? 100 : 0,
      downloadThroughput: slow ? 300000 : -1,
      uploadThroughput: -1,
    });
    if (mode === "failure")
      await p.route("**/heart-*", (r) => r.abort());
    if (mode === "timeout") {
      await p.unroute("**/heart-*");
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.route("**/heart-*", async (r) => {
        await new Promise((resolve) => setTimeout(resolve, 3300));
        await r.continue();
      });
    }
    await p.goto(process.env.URL || "http://127.0.0.1:3000/", {
      waitUntil: "commit",
    });
    if (slow || mode === "timeout") {
      await p.waitForSelector("#arrival.show");
      if (slow) await p.screenshot({ path: "work/check/preloader.png" });
      else
        assert.equal(
          await p
            .locator("#arrival img")
            .evaluate((i) => getComputedStyle(i).animationName),
          "none",
        );
    }
    await p.waitForSelector(".hero");
    await p.waitForSelector("#arrival", { state: "detached" });
    await p.waitForFunction(
      () => document.querySelector(".together")?.naturalWidth > 0,
    );
    await p.waitForLoadState("load");
    await p.waitForTimeout(500);
    const data = await p.evaluate(() => {
      const src = document.querySelector(".together").currentSrc;
      const resource = performance.getEntriesByName(src).at(-1);
      return {
        ...m,
        src: src.split("/").pop(),
        transfer: resource.transferSize,
        end: Math.round(resource.responseEnd),
        fcp: Math.round(
          performance.getEntriesByName("first-contentful-paint")[0].startTime,
        ),
      };
    });
    console.log(mode, JSON.stringify(data));
    if (mode === "failure") assert.equal(data.src, "together.webp");
    if (mode === "timeout") assert(data.gone < data.end);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
