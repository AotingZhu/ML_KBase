"use strict";

const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const { check } = require("../source/common/content.cjs");

// 冷启动实际入口。即使引导已 ready，也须能逐个创建图形、回查注册。
async function verify(root, files, points) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" });
  try {
    const page = await browser.newPage({ offline: true });
    const local = pathToFileURL(root + "/").href;
    let base = local;
    let fileError = null;
    const probe = await browser.newPage({ offline: true });
    try {
      await probe.goto(local + "index.html");
    } catch (error) {
      if (!error.message.includes("ERR_BLOCKED_BY_ADMINISTRATOR")) throw error;
      fileError = "ERR_BLOCKED_BY_ADMINISTRATOR";
      // 受管环境禁止 file://。仅在内存中回放精确清单，无服务器、无放行网络。
      base = "https://mlkb.invalid/迁移 目录/";
      base = new URL(base).href;
      const replay = new Map(files.map(file => [base + file, root + "/" + file]));
      await page.route("**/*", route => {
        const path = replay.get(route.request().url());
        return path ? route.fulfill({ path }) : route.abort();
      });
    } finally {
      await probe.close();
    }
    const expected = new Set(files.filter(f => !f.startsWith("assets/audit/")).map(f => base + f));
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("request", r => {
      if (!expected.has(r.url())) errors.push("非清单请求 " + r.url());
      expected.delete(r.url());
    });
    page.on("requestfailed", r => errors.push("加载失败 " + r.url()));
    await page.goto(base + "index.html");
    const status = page.locator('[role="status"]');
    await page.waitForFunction(() => document.querySelector('[role="status"]')?.dataset.state, null,
      { timeout: 10000 });
    check(await status.getAttribute("data-state") === "ready", await status.textContent());
    const evidence = await page.evaluate(registrations => {
      for (const { id, capabilities } of registrations) {
        const value = MLKB.points.get(id);
        for (const name of capabilities) {
          if (typeof value?.[name] !== "function") throw Error(id + " 注册错误 " + name);
        }
      }
      const ids = new Set();
      const graphics = MLKB.data.get("graphics");
      const inline = MLKB.data.get("inline");
      for (const { id, key, svg, math } of graphics) {
        try {
          for (let i = 0; i < 2; i++) {
            const node = inline(svg);
            if (math && !node.querySelector("path")) throw Error("公式无字形路径");
            const localIds = new Set();
            for (const element of [node, ...node.querySelectorAll("[id]")]) {
              if (!element.id) continue;
              if (ids.has(element.id)) throw Error("重复图形 ID " + element.id);
              ids.add(element.id);
              localIds.add(element.id);
            }
            for (const element of [node, ...node.querySelectorAll("*")]) {
              for (const { name, value } of element.attributes) {
                const ref = name === "href" ? value.slice(1) : /^url\(#(.+)\)$/.exec(value)?.[1];
                if (ref && !localIds.has(ref)) throw Error("嵌入后引用失效 " + ref);
              }
            }
          }
        } catch (error) {
          throw Error(id + "/" + key + " " + error.message);
        }
      }
      return { graphics: graphics.length, embeddedIds: ids.size, registrations };
    }, points);
    check(!errors.length && !expected.size, [...errors, ...expected].join(", "));
    return { ...evidence, browser: browser.version(), offline: true, fileError,
      transport: base === local ? "file" : "offline-replay", requests: files.length - 1 };
  } finally {
    await browser.close();
  }
}
module.exports = verify;
