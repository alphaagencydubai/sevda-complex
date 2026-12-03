const { chromium, webkit } = require("playwright"),
  assert = require("assert");
(async () => {
  let browser = process.env.WK
    ? await webkit.launch({ executablePath: process.env.WK })
    : await chromium.launch({ channel: "chrome" });
  try {
    let p = await browser.newPage({
        viewport: { width: 390, height: 844 },
        reducedMotion: "reduce",
      }),
      errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    p.setDefaultTimeout(5000);
    let el = (x) => p.locator(x),
      b = (x) =>
        p.getByRole("button", { name: x, exact: true }).first().click(),
      url = process.argv[2] || "http://127.0.0.1:8291/docs/",
      db = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("sevda-demo-v1")));
    await p.goto(url);
    await el("#splash").waitFor({ state: "hidden" });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "/tmp/sev.png" });
    await b("EN");
    await p.setViewportSize({ width: 1280, height: 900 });
    await p.screenshot({ path: "/tmp/sevw.png" });
    await p.setViewportSize({ width: 360, height: 780 });
    await b("Book a visit");
    await b("Favorite");
    await b("Book");
    await el(".times button").first().click();
    await b("Save demo booking");
    await el("dialog").getByText("Profile").click();
    await el("button.row").first().click();
    await b("Reschedule");
    await el(".times button").last().click();
    await b("Save demo booking");
    await el("dialog .icon").click();
    await b("CEO panel");
    await b("Reservations");
    await el("input[type=search]").fill("Guest");
    await el("button.row").first().click();
    await b("Confirm");
    await b("Mark paid");
    await b("Complete visit");
    await b("Close");
    assert.equal((await db()).clients[0].points, 10);
    for (let i = 0; i < 8; i++) {
      await el("aside button").nth(i).click();
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await b("Home");
    await el("nav button").nth(3).click();
    await el("textarea").fill("Test question");
    await b("Save demo request");
    await b("CEO panel");
    await b("Consulting");
    await el("button.row").first().click();
    await el("textarea").fill("Test reply");
    await el("dialog select").selectOption("2");
    await b("Save changes");
    await b("Services");
    await b("Add");
    for (let [k, v] of Object.entries({
      en: "Test",
      fa: "تست",
      price: "50000",
      dur: "30",
    }))
      await el("input[name=" + k + "]").fill(v);
    await b("Save changes");
    assert.equal((await db()).services[0].en, "Test");
    assert.equal((await db()).requests[0].status, 2);
    await b("فا");
    await el("aside button").first().click();
    await p.screenshot({ path: "/tmp/seva.png" });
    if (!process.env.WK) {
      await p.waitForFunction(() => !!navigator.serviceWorker.controller);
      await p.context().setOffline(true);
      await p.reload();
      await el("aside").waitFor();
      assert.equal((await db()).clients[0].points, 10);
    }
    assert.deepEqual(errors, []);
    console.log("PASS", url);
  } finally {
    await browser.close();
  }
})();
