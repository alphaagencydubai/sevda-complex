const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 375, height: 750 } }),
      el = (s) => p.locator(s),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(12000);
    await p.goto(process.argv[2] || "http://127.0.0.1:8291/docs/");
    await el("#splash").waitFor({ state: "hidden" });
    await el(".copy button").click();
    await el("input[type=search]").fill("ميكاپ");
    assert.equal(await el(".service-open").count(), 1);
    await el("input[type=search]").fill("");
    await p.waitForFunction(
      () =>
        document.querySelectorAll(".service-open img").length === 9 &&
        [...document.querySelectorAll(".service-open img")].every(
          (i) => i.naturalWidth > 0,
        ),
    );
    assert.equal(
      new Set(
        await el(".service-open img").evaluateAll((imgs) =>
          imgs.map((i) => i.src),
        ),
      ).size,
      9,
    );
    await el(".service-open").first().click();
    await el(".dates button").nth(5).click();
    await el(".times button").first().click();
    assert((await el(".chosen").innerText()).includes("–"));
    await el(".dates button").nth(6).click();
    assert(await el(".commit button").isDisabled());
    await el(".times button").first().click();
    await el(".commit button").click();
    await el(".receipt").waitFor();
    await p.waitForTimeout(420);
    const r = await el(".sheet-head").boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + 10);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width / 2, r.y + 145, { steps: 10 });
    await p.mouse.up();
    await el("dialog").waitFor({ state: "hidden" });
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await p.context().setOffline(true);
    await p.reload();
    await el("#splash").waitFor({ state: "hidden" });
    await p.waitForFunction(
      () =>
        [...document.querySelectorAll(".service-open img")].filter(
          (i) => i.naturalWidth,
        ).length === 9,
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS, Persian search, nine photos, date reset, receipt, drag and offline images",
    );
  } finally {
    await b.close();
  }
})();
