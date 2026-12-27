"use strict";

const fs = require("node:fs");
const path = require("node:path");

const { chromium } = require("playwright");
const root = path.resolve(__dirname, "../../..");
const pack = path.join(root, "build/controlled/package");
const read = file => fs.readFileSync(file, "utf8");

// 受控点只画圆点和轨迹。可手动交回未决计算，用于稳定重现乱序。
function fixture() {
  const pending = new Map();
  window.submit = x => pending.get(x)();
  window.calls = [];
  MLKB.points.register("test-a", {
    compute({ x }) {
      calls.push(x);
      const result = { result: x * x, state: { offset: Number(x) } };
      if (x === "7" || x === "8") return new Promise(resolve => pending.set(x, () => resolve(result)));
      return result;
    },
    demo(applied) {
      const x = applied ? applied.state.offset : 1;
      const row = MLKB.data.get("requirements").find(r => r.id === "test-a");
      const { type, jump, playPauseResume } = row.demoControls;
      const steps = jump ? [0, 300, 750].map((at, i) => ({ at, label: "阶段" + i })) : [];
      if (x === 9) steps[1].at = 0;
      return {
        duration: playPauseResume ? 1000 : 0,
        steps,
        frame({ time, step }) {
          const position = x + (type === "steps" ? step * 3 : time / 100);
          let href = "#dot";
          if (x === 10) href = "#missing";
          if (x === 6) href = "other.svg#dot";
          return '<svg viewBox="0 0 25 10"><defs><circle id="dot" r="1"/>' +
            '<clipPath id="clip"><rect width="25" height="10"/></clipPath></defs>' +
            '<g clip-path="url(#clip)"><path d="M0 5H' + position + '" stroke="blue"/>' +
            '<use href="' + href + '" x="' + position + '" y="5"/></g></svg>';
        }
      };
    }
  });
}

async function check(baseRow) {
  const host = document.createElement("div");
  document.body.append(host);
  const detail = MLKB.features.get("detail");
  const parameters = MLKB.features.get("parameters");
  const demo = MLKB.features.get("demo");
  const rows = MLKB.data.get("requirements");
  const index = rows.findIndex(row => row.id === "test-a");
  const log = [];
  function expect(ok, message) {
    if (!ok) throw Error(message + " · " + host.textContent.slice(-200));
  }
  function configure(type, dynamic = true, adjustable = true) {
    const row = structuredClone(baseRow);
    row.demo.type = type;
    row.facts.staticInsufficient.value = dynamic;
    row.facts.adjustable.value = adjustable;
    rows[index] = MLKB.data.get("coverage")({
      audit: [row], finalLevel: () => "核心"
    }, [row]).resolve(row.id);
    expect(rows[index].ready, "覆盖");
  }
  function click(node, label) {
    const button = Array.from(node.querySelectorAll("button")).find(b => b.textContent === label);
    expect(button && !button.disabled, label);
    button.click();
  }
  const position = node => Number(node.querySelector("use").getAttribute("x"));
  const mount = () => detail.mount(host, "test-a");

  configure("continuous", true, false);
  const independent = mount();
  const live = demo.mount(independent);
  click(host, "播放");
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  click(host, "暂停");
  expect(live.read().time > 0 && position(independent.slots.dynamic) > 1, "真实帧");
  live.destroy();
  log.push("E-001 独立连续型，浏览器原生帧推进，暂停和清理通过");

  // 以下以可控帧时间核对每一个时点及待执行回调数。
  let now = 0;
  let serial = 0;
  const frames = new Map();
  performance.now = () => now;
  window.requestAnimationFrame = callback => {
    frames.set(++serial, callback);
    return serial;
  };
  window.cancelAnimationFrame = id => frames.delete(id);
  function tick(ms) {
    now += ms;
    const batch = [...frames.values()];
    frames.clear();
    for (const callback of batch) callback(now);
  }
  async function edit(x) {
    const input = host.querySelector("input");
    input.value = x;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await Promise.resolve();
  }
  for (const type of ["continuous", "steps", "mixed", "manual"]) {
    configure(type);
    const page = mount();
    const params = parameters.mount(page);
    const slot = page.slots.dynamic;
    const instance = demo.mount(page, params);
    expect(!slot.querySelector("svg"), "等待首个生效值");
    await Promise.resolve();
    const timed = type !== "manual";
    const jumps = type === "steps" || type === "mixed";
    const labels = Array.from(slot.querySelectorAll("button"), b => b.textContent);
    expect(labels.includes("播放") === timed && labels.includes("阶段1") === jumps, "矩阵");
    log.push("E-002 " + type + " 控制=" + (labels.join("/") || "无"));
    click(host, "展开下一步");
    function state(time, step, x, playing = false) {
      const s = instance.read();
      expect(s.time === time && s.step === step && position(slot) === x &&
        s.playing === playing && frames.size === Number(playing), JSON.stringify({ s, time, step, x }));
      expect(page.read().steps.join() === "step", "推导独立");
      const use = slot.querySelector("use");
      expect(use.getBBox().width > 0, "图元不可见");
      expect(use.getAttribute("href") === "#" + slot.querySelector("circle").id &&
        slot.querySelector("g").getAttribute("clip-path") === "url(#" + slot.querySelector("clipPath").id + ")",
        "内部引用");
      const ids = Array.from(document.querySelectorAll("[id]"), n => n.id);
      expect(ids.length === new Set(ids).size, "重复 ID");
      return [s.time, s.step, position(slot)].join("/");
    }
    const initial = state(0, jumps ? 0 : -1, 2);
    const firstId = slot.querySelector("circle").id;
    if (timed) {
      click(slot, "播放");
      tick(350);
      click(slot, "暂停");
      const paused = state(350, jumps ? 1 : -1, type === "steps" ? 5 : 5.5);
      tick(5000);
      click(slot, "继续");
      const resumed = state(350, jumps ? 1 : -1, type === "steps" ? 5 : 5.5, true);
      tick(450);
      const next = state(800, jumps ? 2 : -1, type === "steps" ? 8 : 10, true);
      log.push("E-003 " + type + " 时间ms/步骤/x 播放=" + initial + " 暂停=" + paused +
        " 等待5000ms后恢复=" + resumed + " 推进=" + next);
      if (jumps) {
        for (const [i, at] of [[1, 300], [0, 0], [2, 750]]) {
          click(slot, "阶段" + i);
          const actual = state(at, i, type === "steps" ? 2 + i * 3 : 2 + at / 100);
          expect(slot.querySelector('[aria-pressed="true"]').textContent === "阶段" + i, "步骤标识");
          log.push("E-004 " + type + " 目标=" + i + "@" + at + " 实测=" + actual);
        }
        click(slot, "继续");
      }
      tick(500);
      state(1000, jumps ? 2 : -1, type === "steps" ? 8 : 12);
      click(slot, "播放");
      tick(200);
      click(slot, "复位演示");
      state(0, jumps ? 0 : -1, 2);
    }
    await edit("4");
    state(0, jumps ? 0 : -1, 4);
    expect(slot.querySelector("circle").id !== firstId, "重新嵌入未换 ID");
    const output = () => page.slots.parameters.querySelector("output").textContent;
    expect(output().endsWith("结果：16"), "有效结果");
    if (type === "manual") {
      const positions = [2, 4];
      for (const x of [5, 3]) {
        await edit(String(x));
        state(0, -1, x);
        expect(output().endsWith("结果：" + x * x), "手动参数对应结果");
        positions.push(position(slot));
      }
      log.push("E-005 manual 图形 x=" + positions.join("→") + "，结果 4→16→25→9，未排帧");
    }
    if (type === "mixed") {
      click(slot, "播放");
      tick(350);
      const before = calls.length;
      await edit("11");
      expect(calls.length === before && output().endsWith("结果：16"), "无效值参与计算");
      state(350, 1, 7.5, true);
      await edit("7");
      await edit("3");
      submit("7");
      await Promise.resolve();
      state(0, 0, 3);
      expect(output().endsWith("结果：9"), "过期结果");
      click(slot, "阶段2");
      state(750, 2, 10.5);
      log.push("E-005 x=4 → 16，350ms 图形 x=7.5，非法 11 未计算且保留；7 迟于 3 返回，结果 9，步骤 2 图形 x=10.5");
      await edit("9");
      expect(slot.textContent.includes("关键步骤错误") && !slot.querySelector("svg"), "错序步骤");
      await edit("10");
      expect(slot.textContent.includes("图元不存在") && !slot.querySelector("svg"), "悬空图元");
      await edit("6");
      expect(slot.textContent.includes("禁止跨文件图元") && !slot.querySelector("svg"), "跨文件图元");
    }
    click(host, "恢复默认参数");
    await Promise.resolve();
    state(0, jumps ? 0 : -1, 2);
    expect(output().endsWith("结果：4"), "默认结果");
    log.push("E-006 " + type + " 有效变化与复位、推导独立、SVG 唯一化和本图引用通过");
    if (timed) click(slot, "播放");
    instance.destroy();
    await edit("5");
    tick(500);
    expect(!slot.childNodes.length && !frames.size, "离开清理");
    params.destroy();
  }

  configure("mixed");
  const page = mount();
  const params = parameters.mount(page);
  await Promise.resolve();
  const original = demo.mount(page, params);
  click(host, "播放");
  const replacement = demo.mount(page, params);
  expect(!original.read().playing && frames.size === 0 && position(page.slots.dynamic) === 2, "重复挂接");
  click(host, "播放");
  tick(150);
  await edit("8");
  const other = detail.mount(host, "test-b");
  expect(demo.mount(other) === undefined, "静态点");
  submit("8");
  await Promise.resolve();
  tick(900);
  expect(!replacement.read().playing && replacement.read().time === 150 &&
    !frames.size && !host.querySelector("[data-slot]"), "旧帧或迟到响应");
  params.destroy();
  configure("steps", false, false);
  const optional = mount();
  const extra = demo.mount(optional);
  expect(!optional.slots.dynamic && host.querySelector('[data-module="E"] fieldset svg'), "主动提供演示");
  extra.destroy();
  log.push("E-007 错序、悬空及跨文件引用拒绝，重复挂接清理，切换 test-b 后旧帧停在 150ms，未决帧 0，迟到 8 丢弃，主动提供演示可挂接");
  return log;
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" });
  try {
    const page = await browser.newPage({ offline: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const base = "https://mlkb.invalid/";
    const manifest = read(path.join(pack, "assets/js/manifest.js"));
    const features = ["detail", "parameters", "demo"].map(id => ({ id, src: "assets/js/" + id + ".js" }));
    const files = new Map(features.map(({ src }) => [src, read(path.join(root, "runtime", src))]));
    // copy 须先于 detail 注册。
    const copy = '{"id":"copy","src":"assets/js/copy.js"}';
    files.set("assets/js/manifest.js", manifest.replace(copy, copy + "," + JSON.stringify(features).slice(1, -1)));
    files.set("index.html", read(path.join(pack, "index.html")).replace("</head>",
      '<link rel="stylesheet" href="assets/css/detail.css"></head>'));
    files.set("assets/css/detail.css", read(path.join(root, "runtime/assets/css/detail.css")));
    files.set(manifest.match(/assets\/points\/p-\w+\.js/)[0], "(" + fixture.toString() + ")()");
    await page.route("**/*", route => {
      const url = route.request().url();
      const file = url.slice(base.length);
      if (!url.startsWith(base) || !/^(index\.html|assets\/[a-z]+\/[a-z0-9-]+\.(js|css))$/.test(file)) {
        errors.push(url);
        return route.abort();
      }
      if (!files.has(file)) return route.fulfill({ path: path.join(pack, file) });
      const contentType = file.endsWith("js") ? "application/javascript" :
        file.endsWith("css") ? "text/css" : "text/html";
      return route.fulfill({ body: files.get(file), contentType: contentType + "; charset=utf-8" });
    });
    await page.goto(base + "index.html");
    await page.waitForFunction(() => document.querySelector("[role=status]").dataset.state);
    if (await page.locator("[role=status]").getAttribute("data-state") !== "ready") {
      throw Error(await page.locator("[role=status]").textContent());
    }
    const row = JSON.parse(read(path.join(root, "build/fixtures/source/points/test-a/coverage.json")));
    const log = await page.evaluate(check, row);
    if (errors.length) throw Error(errors.join(", "));
    console.log("Chromium", browser.version(), "offline=true 内存回放，受控样例");
    console.log(log.join("\n"));
  } finally {
    await browser.close();
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
