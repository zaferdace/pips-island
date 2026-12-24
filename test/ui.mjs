import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { levels } from "../engine.mjs";
const { webkit } = createRequire(import.meta.url)(
  process.env.PW || "playwright",
);
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const server = createServer(async (req, res) => {
  const file =
    new URL(req.url, "http://127.0.0.1").pathname.slice(1) || "index.html";
  if (!/^(?:[\w.-]+|(?:art|voice)\/[\w.-]+)$/.test(file))
    return res.writeHead(404).end();
  try {
    const body = await readFile(file);
    res.setHeader(
      "Content-Type",
      {
        js: "text/javascript",
        mjs: "text/javascript",
        html: "text/html",
        css: "text/css",
        webp: "image/webp",
        mp3: "audio/mpeg",
        png: "image/png",
        woff2: "font/woff2",
        webmanifest: "application/manifest+json",
      }[file.split(".").pop()] || "application/octet-stream",
    );
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await webkit.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
  });
  let bugs = [];
  page.on("pageerror", (e) => bugs.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) bugs.push(r.url());
  });
  const go = (id) =>
    page
      .locator('[data-id="' + id + '"]')
      .first()
      .click({ timeout: 3500 });
  await page.goto(
    process.env.URL || "http://127.0.0.1:" + server.address().port + "/",
  );
  await page.waitForSelector(".hero", { timeout: 6000 });
  await page.screenshot({ path: "/private/tmp/pip-home.jpg" });
  let read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("pip.v1.0")));
  for (let i = 0; i < 4; i++) {
    await go("subject:0");
    await go("game:" + i);
    const original = await read();
    await go("demo:" + i);
    await go("play");
    await go("hint");
    if (i === 2) {
      for (let p of ["sh", "p", "i"])
        await page.getByRole("button", { name: p, exact: true }).click();
      await go("check");
      assert.equal(
        await page.locator(".wordSlots b").first().innerText(),
        "sh",
      );
      await go("undo");
      for (let part of ["sh", "i", "p"])
        await page
          .locator(".block")
          .getByText(part, { exact: true })
          .or(page.getByRole("button", { name: part, exact: true }))
          .first()
          .dragTo(page.locator(".wordSlots"));
      await go("check");
      await go("next");
    }
    assert.deepEqual(await read(), original);
    await go("home");
  }
  await go("subject:1");
  await go("game:4");
  const before = await read();
  await go("demo:4");
  for (let i = 0; i < 4; i++) await go("pick:0");
  await go("check");
  assert.equal(await page.locator(".overflow").innerText(), "+ 1");
  await go("undo");
  await go("check");
  await go("next");
  assert.deepEqual(await read(), before);
  await go("home");
  for (let game of [5, 6, 7]) {
    await go("game:" + game);
    await go("demo:" + game);
    const button = (x) => page.getByRole("button", { name: x, exact: true });
    if (game === 5) {
      await button("10").dragTo(page.locator(".railway"));
      assert.equal(await page.locator(".missing").innerText(), "10");
      await go("check");
    } else if (game === 6) {
      for (let n = 0; n < 8; n++) await go("deal:0");
      assert.equal(await page.locator(".digit").count(), 0);
      await go("resetShare");
      for (let n = 0; n < 8; n++) await go("deal:" + (n % 2));
      await button("4").click();
    } else {
      await button("10p").dragTo(page.locator(".till"));
      await button("10p").click();
      await go("check");
      assert.match(await page.locator(".label").innerText(), /Over by 3p/);
      await go("undo");
      await button("5p").click();
      await button("2p").click();
      await go("check");
    }
    await go("next");
    assert.deepEqual(await read(), before);
    await go("home");
  }
  for (let l of levels) {
    await go("subject:" + Math.floor(l.i / 4));
    await go("game:" + l.i);
    await go("level:" + l.id);
    let q = (await read())[l.id].current.q;
    if (l.j === 0)
      await page.screenshot({ path: "/private/tmp/pip-" + l.i + ".jpg" });
    if (l.i > 4) {
      for (let [width, height] of [
        [768, 1024],
        [390, 844],
        [1180, 820],
        [1024, 768],
      ]) {
        await page.setViewportSize({ width, height });
        await page.screenshot({
          path: "/private/tmp/m-" + l.id + "-" + width + ".jpg",
          animations: "disabled",
        });
        assert(
          await page
            .locator(".mathRow button, .boxDeal, .instruction,.dial,.mathStage")
            .evaluateAll((xs) =>
              xs.every((x) => {
                const r = x.getBoundingClientRect();
                return (
                  r.left >= 0 &&
                  r.right <= innerWidth + 1 &&
                  r.bottom <= innerHeight
                );
              }),
            ),
          l.id + " " + width,
        );
      }
      if (q.kind === "share") {
        for (let i = 0; i < q.answer * q.groups; i++)
          await go("deal:" + (i % q.groups));
      }
    }
    if (l.i < 4) {
      for (const [width, height] of [
        [768, 1024],
        [390, 844],
        [1024, 768],
      ]) {
        await page.setViewportSize({ width, height });
        await page
          .locator(".choices")
          .evaluate((el) =>
            Promise.allSettled(
              el.getAnimations({ subtree: true }).map((a) => a.finished),
            ),
          );
        await page.screenshot({
          path: "/private/tmp/en-" + l.id + "-" + width + ".jpg",
        });
        assert(
          await page.locator(".choices button").evaluateAll((bs) =>
            bs.every((el) => {
              const r = el.getBoundingClientRect();
              return (
                r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight
              );
            }),
          ),
          l.id + " " + width,
        );
      }
    }
    if (l.i === 4) {
      for (let [width, height] of [
        [768, 1024],
        [390, 844],
        [1180, 820],
        [1024, 768],
      ]) {
        await page.setViewportSize({ width, height });
        await page.screenshot({
          path: "/private/tmp/apple-" + l.j + "-" + width + ".jpg",
        });
        assert(
          await page
            .locator(".farmer i")
            .evaluate((el) => el.offsetHeight > 100),
        );
        assert(
          await page
            .locator(".farmBar button")
            .first()
            .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight),
        );
      }
      await go("tickle");
      assert(
        ["laugh", "surprise"].includes(
          await page.locator(".farmer").getAttribute("data-pose"),
        ),
      );
      if (l.j === 0) {
        const a = page.locator(".apple1");
        await a.dragTo(page.locator(".crate"));
        assert.equal((await read())[l.id].current.move.length, 1);
        await go("undo");
      }
    }
    if (l.id === "0-0") {
      await go("pick:" + q.options.findIndex((x) => x !== q.answer));
      await page.reload();
      await go("level:0-0");
      assert.equal((await read())[l.id].current.errors, 1);
    }
    if (q.parts) {
      for (let p of q.parts) await go("pick:" + q.options.indexOf(p));
      await go("check");
    } else if (q.kind === "money" || q.kind === "farm") {
      for (let n = q.answer; n;) {
        let v = q.options.filter((x) => x <= n).sort((a, b) => b - a)[0];
        await go("pick:" + q.options.indexOf(v));
        n -= v;
      }
      await go("check");
    } else {
      if (q.kind === "gems") for (let n = 0; n < q.take; n++) await go("gem");
      await go("pick:" + q.options.indexOf(q.answer));
      if (q.kind === "train") await go("check");
    }
    assert.equal((await read())[l.id].wins, l.id === "0-0" ? 0 : 1, l.id);
    await go("home");
  }
  await go("subject:0");
  await go("game:0");
  await go("dictionary");
  await go("hear:0");
  await go("home");
  await go("report");
  await go("profile:1");
  await go("subject:0");
  await go("level:0-0");
  await go("hint");
  let p1 = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("pip.v1.1"))["0-0"]);
  for (let i = 0; i < 5; i++) {
    let s = await p1(),
      q = s.current.q;
    await go("pick:" + q.options.indexOf(q.answer));
    await go("next");
  }
  let s = await p1();
  assert.equal(s.wins, 4);
  assert.equal(s.step, 1);
  assert.equal(s.hints, 1);
  await go("home");
  await go("report");
  assert.equal(await page.locator("article").count(), 1);
  await go("profile:0");
  await go("settings");
  page.once("dialog", (d) => d.dismiss());
  await go("delete");
  await go("home");
  assert.equal(Object.keys(await read()).length, levels.length);
  for (let [width, height] of [
    [768, 1024],
    [1180, 820],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.screenshot({ path: "/private/tmp/pip-" + width + ".jpg" });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  if (!process.env.URL) {
    server.close();
    server.closeAllConnections();
  }
  await page.reload();
  await page.waitForSelector(".hero", { timeout: 3500 });
  await go("subject:0");
  await go("level:0-0");
  assert(
    await page.evaluate(
      async () =>
        (await fetch("voice/w0.mp3", { headers: { Range: "bytes=0-1" } }))
          .status === 206,
    ),
  );
  await go("home");
  await go("game:3");
  await go("level:3-0");
  await page.waitForSelector(".storyBook");
  assert(
    await page.evaluate(
      async () =>
        (await fetch("voice/tale0.mp3", { headers: { Range: "bytes=0-1" } }))
          .status === 206,
    ),
  );
  assert.deepEqual(bugs, []);
  console.log(
    "WebKit passed 29 levels, reload, profiles, viewports, offline and audio ranges",
  );
} finally {
  server.close();
  await browser.close();
}
