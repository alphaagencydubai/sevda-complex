const { webkit, chromium } = require("playwright"),
  assert = require("assert");
(async () => {
  const browser = process.env.WK
    ? await webkit.launch()
    : await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } }),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.argv[2] || "http://localhost:8291/docs/", {
      waitUntil: "domcontentloaded",
    });
    await p.waitForTimeout(1150);
    await p.screenshot({
      path: "/tmp/sev-boot" + (process.env.WK ? "wk" : "") + ".png",
    });
    await p.locator("#splash").waitFor({ state: "hidden" });
    assert(await p.locator("footer img").evaluate((x) => x.naturalWidth > 0));
    for (const lang of ["fa", "en"]) {
      if (lang === "en") await p.getByText("EN", { exact: true }).click();
      const samples = await p.evaluate(async () => {
        let h = document.querySelector(".handle"),
          n = document.querySelector("nav"),
          t = n.querySelector("button"),
          start = performance.now(),
          events = [0, 135, 260, 370, 470],
          out = [];
        while (performance.now() - start < 1450) {
          await new Promise(requestAnimationFrame);
          let ms = performance.now() - start;
          if (ms >= events[0]) {
            events.shift();
            h.click();
          }
          out.push([ms, n.getBoundingClientRect().width, t.offsetWidth]);
        }
        return out;
      });
      assert.equal(new Set(samples.map((s) => s[2])).size, 1);
      assert(samples.at(-1)[1] < 66);
      assert(samples.some((s) => s[1] > 160 && s[1] < 240));
      console.log(
        lang,
        samples.length,
        "frames; fixed tab widths; rapid reversals passed",
      );
      await p.locator(".handle").click();
      await p.waitForTimeout(740);
      await p.evaluate(() => scrollTo({ top: 410, behavior: "instant" }));
      await p.waitForTimeout(145);
      await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await p.waitForTimeout(800);
      assert(await p.locator("nav").evaluate((n) => n.offsetWidth > 360));
    }
    await p.screenshot({ path: "/tmp/sev-dock.png" });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
