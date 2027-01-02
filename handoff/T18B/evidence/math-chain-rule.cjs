"use strict";
// 从仓库根目录运行。只装入本点及实际公共脚本，内存中替代注册容器、编译数据和时钟。
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createHash } = require("node:crypto");
const { chromium } = require("playwright");
const id = "math-chain-rule";
const dir = "source/points/" + id + "/";
const read = file => fs.readFileSync(file, "utf8");
const json = file => JSON.parse(read(file));
const sha = file => createHash("sha256").update(read(file)).digest("hex");
const inputs = ["T11A", "T12A", "T18A"].map(task => {
  const m = json(`handoff/${task}/${task}-交接清单.json`);
  assert.ok(["completed", "completed_with_open_issues"].includes(m.status));
  for (const file of m.required_files) {
    const digest = sha(file);
    if (m.sha256) assert.equal(digest, m.sha256[file]);
  }
  console.log(task, m.status, m.required_files.length, m.sha256 ? "hashes matched" : "files present");
  return m;
});
const accepted = inputs[2].points[id];
assert.ok(inputs[2].scope.accepted.includes(id));
assert.ok(accepted.T18B.every(f => inputs[2].required_files.includes(f)));
assert.equal(accepted.parameters, false);
assert.equal(accepted.dynamic, true);
assert.equal(accepted.demo_type, "steps");
const declared = json(dir + "registration.json");
assert.deepEqual(declared, { id, capabilities: ["demo"] });
assert.equal(fs.existsSync(dir + "compute.js"), false);
assert.equal(fs.existsSync(dir + "parameters.json"), false);
const src = read(dir + "demo.js").trim();
assert.doesNotMatch(src, /\b(?:MLKB|window|document|globalThis|navigator|location|self|parent|frames|import|export|fetch|XMLHttpRequest|Worker|SharedWorker|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|eval|Function|require|innerHTML|outerHTML)\b|(?:https?|file):\/\/|\.\.\/|<object/);
console.log("registration", JSON.stringify(declared), "demo.js", sha(dir + "demo.js"));

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" });
  try {
    const page = await browser.newPage({ offline: true });
    console.log(process.version, "Playwright", require("playwright/package.json").version, "Chromium", browser.version());
    const errors = [];
    page.on("request", req => errors.push(req.url()));
    page.on("pageerror", e => errors.push(e.message));
    await page.setContent('<main></main>');
    await page.addStyleTag({ content: read("runtime/assets/css/detail.css") });
    await page.evaluate(() => {
      function registry() {
        const entries = new Map();
        return {
          get: k => entries.get(k),
          register(k, v) {
            if (entries.has(k)) throw Error("duplicate " + k);
            entries.set(k, v);
          }
        };
      }
      window.MLKB = { data: registry(), points: registry(), features: registry(),
        fragment: { encode: parts => "#" + parts.join("/") } };
    });
    for (const file of ["runtime/assets/data/coverage.js", "source/common/inline.js",
      "runtime/assets/js/detail.js", "runtime/assets/js/parameters.js", "runtime/assets/js/demo.js"]) {
      await page.addScriptTag({ content: read(file) });
    }
    await page.addScriptTag({ content: `"use strict"; MLKB.points.register("${declared.id}", Object.freeze({demo: (${src}\n)}));` });
    const report = await page.evaluate(({ id, accepted, coverage, E, D }) => {
      const log = [];
      function check(ok, msg) { if (!ok) throw Error(msg); }
      const { data, features, points } = MLKB;
      const grade = { id, finalLevel: accepted.final_level };
      const row = data.get("coverage")({ audit: [grade], finalLevel: key => key === id && grade.finalLevel }, [coverage]).resolve(id);
      check(row.ready && !row.parameters && !row.parameterFeatures && row.dynamic && !row.combinedRequirements &&
        row.demoControls.type === "steps" && row.demoControls.playPauseResume && row.demoControls.jump, "coverage");
      check(Object.keys(points.get(id)).join() === "demo", "capabilities");
      log.push("coverage ready, parameters=false, dynamic=true, steps, playPauseResume+jump, demo only");
      const detailId = accepted.detail_id;
      data.register("locations", { resolve: key => key === id && { detailId, name: id, detailTitle: id } });
      data.register("grades", [grade]);
      data.register("links", []);
      data.register("requirements", [row]);
      data.register("details", [{ pointId: id, detailId, modules: [D, E] }]);
      const host = document.querySelector("main");
      const detail = features.get("detail").mount(host, id);
      host.querySelector('[data-module="D"] button').click();
      const before = JSON.stringify(detail.read());
      check(detail.read().steps.length === 1, "D setup");
      check(features.get("parameters").mount(detail) === undefined && !detail.slots.parameters, "parameters slot");
      let now = 0, serial = 0;
      const requests = new Map();
      performance.now = () => now;
      window.requestAnimationFrame = fn => { requests.set(++serial, fn); return serial; };
      window.cancelAnimationFrame = key => requests.delete(key);
      function tick(ms) {
        now += ms;
        const queue = [...requests.values()];
        requests.clear();
        queue.forEach(fn => fn(now));
      }

      const plan = points.get(id).demo(undefined);
      const names = ["确定输入", "计算共享中间量", "计算两条分支", "计算最终输出",
        "确定局部导数", "回传上路贡献", "汇总两路贡献", "回传至原始输入"];
      check(plan.duration === 16000 && plan.steps.length === 8, "duration/steps");
      const slot = detail.slots.dynamic;
      const mount = () => features.get("demo").mount(detail);
      let instance = mount();
      const svg = () => slot.querySelector("svg");
      const buttons = [...slot.querySelectorAll("button")];
      const [play, reset, ...jumps] = buttons;
      check(jumps.length === 8, slot.textContent);
      const snapshots = [];
      function verify(time, step, playing) {
        const state = instance.read();
        check(state.pointId === id && state.time === time && state.step === step && state.playing === playing,
          JSON.stringify(state));
        check(requests.size === Number(playing) && play.textContent === (playing ? "暂停" : time > 0 && time < 16000 ? "继续" : "播放"), "clock");
        check(jumps.every((b, i) => b.getAttribute("aria-pressed") === String(i === step)), "selected step");
        check(JSON.stringify(detail.read()) === before, "D changed");
        const markup = svg().outerHTML;
        if (snapshots[step]) check(markup === snapshots[step], "frame differs at " + time);
        return markup;
      }
      // 06-3.3 §5.2。逐帧核对实际图形中的全部文字和四层节点，禁止泄漏后续结果。
      const values = ["x=1", "u=3", "a=9", "b=3", "y=12"];
      const formulas = ["输入", "u=2x+1", "a=u²", "b=u", "y=a+b"];
      const equations = ["x=1", "u=2×1+1=3", "a=3²=9   b=3", "y=9+3=12",
        "u=3   da/du=2u=6", "1×6=6", "dy/du=6+1=7", "dy/dx=7×2=14"];
      const summaries = [
        ["待处理", "待处理", "u   待回传 0/2", "待回传"],
        ["1×6=6", "待处理", "u   部分和 1/2", "6"],
        ["1×6=6", "1×1=1", "u   完整 2/2", "6+1=7"]
      ];
      verify(0, 0, false);
      play.click();
      for (let i = 0; i < 8; i++) {
        const t = i * 2000;
        const raw = plan.frame({ time: t, step: i });
        check(/^<svg /.test(raw) && !raw.includes("xmlns") && raw.endsWith("</svg>"), "SVG format");
        check(plan.steps[i].at === t && plan.steps[i].label === names[i] && jumps[i].textContent === names[i], "jump");
        if (i) tick(1);
        snapshots[i] = verify(t, i, true);
        const labels = [...svg().querySelectorAll("[data-text]")];
        check(labels.every(el => el.getBBox().width > 0 && el.querySelector("path")), "empty outline");
        const expected = ["步骤 " + i + "   " + names[i], equations[i], "待处理", "当前", "已处理"];
        if (i >= 4) expected.push("du/dx=2", "da/du=6", "db/du=1", "∂y/∂a=1", "∂y/∂b=1");
        const received = [i === 7 && "dy/dx=14", i >= 6 ? "dy/du=7" : i === 5 && "部分和 6",
          i >= 4 && "∂y/∂a=1", i >= 4 && "∂y/∂b=1", i >= 4 && "dy/dy=1"];
        const forward = values.map((v, j) => i >= [0, 1, 2, 2, 3][j] ? v : "待计算");
        formulas.forEach((s, j) => {
          expected.push(s, forward[j]);
          if (received[j]) expected.push(received[j]);
        });
        const [a, b, progress, sum] = summaries[i < 5 ? 0 : i === 5 ? 1 : 2];
        expected.push(i >= 5 ? "上路贡献   已处理" : "上路贡献", a,
          i >= 6 ? "下路贡献   已处理" : "下路贡献", b, progress, sum);
        const actual = labels.map(el => el.dataset.text);
        check(JSON.stringify(actual) === JSON.stringify(expected), "labels " + actual);
        log.push(t + " ms " + actual.join(" | "));
        tick(1999);
        verify(t + 1999, i, true);
      }
      tick(1);
      verify(16000, 7, false);
      play.click();
      verify(0, 0, true);
      tick(11500);
      play.click();
      verify(11500, 5, false);
      tick(5000);
      verify(11500, 5, false);
      play.click();
      tick(499);
      verify(11999, 5, true);
      tick(1);
      verify(12000, 6, true);
      log.push("8 intervals: starts and +1999 unchanged, 16000 stopped at 7. Pause 11500 +5000 wait frozen, resume +499=11999/5, +1=12000/6");
      reset.click();
      verify(0, 0, false);
      for (let from = 0; from < 8; from++) {
        for (let to = 0; to < 8; to++) {
          jumps[from].click();
          verify(from * 2000, from, false);
          jumps[to].click();
          verify(to * 2000, to, false);
        }
      }
      play.click();
      jumps[5].click();
      verify(10000, 5, false);
      instance.reset();
      verify(0, 0, false);
      log.push("64/64 jump pairs identical to playback including 0→6, 7→5, 7→2. Playing jump, button/API reset, D unchanged");
      play.click();
      tick(11500);
      instance.destroy();
      tick(6000);
      check(!requests.size && !slot.childNodes.length && !instance.read().playing, "destroy");
      instance = mount();
      check(instance.read().time === 0 && svg().outerHTML === snapshots[0], "remount");
      slot.querySelector("button").click();
      host.replaceChildren();
      tick(1);
      check(!requests.size && !slot.childNodes.length && !instance.read().playing, "detach");
      log.push("destroy, fresh remount, detached during play: no pending callback or residual view");
      return log;
    }, { id, accepted, coverage: json(dir + "coverage.json"), E: json(dir + "modules/E.json"),
      D: { id: "D", title: "D", blocks: [], derivation: json(dir + "modules/D.json").derivation.map(
        ({ id }) => ({ id, body: [], basis: [] })) } });
    assert.deepEqual(errors, []);
    console.log(report.join("\n") + "\nrequests=0 pageErrors=0");
  } finally {
    await browser.close();
  }
  const y = x => (2 * x + 1) ** 2 + (2 * x + 1);
  assert.deepEqual([y(1), 1 * 6 * 2 + 1 * 1 * 2, 8 * 1 + 6], [12, 14, 14]);
  for (const h of [0.125, 1e-5]) {
    const slope = (y(1 + h) - y(1 - h)) / (2 * h);
    const error = Math.abs(slope - 14);
    assert.ok(h === 0.125 ? error === 0 : error <= 1e-9);
    console.log({ h, slope, error });
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
