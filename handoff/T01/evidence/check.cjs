// 独立受控测试。仅测试机使用 Node 和 jsdom，不进入 runtime/。
const { JSDOM, ResourceLoader, VirtualConsole } = require("jsdom");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { tmpdir } = require("node:os");
const { pathToFileURL, fileURLToPath } = require("node:url");

const source = path.resolve("runtime");
const manifest = "assets/js/manifest.js";
const base = ["assets/css/entry.css", "assets/js/boot.js", manifest];
const stages = ["identity", "relations", "details", "text", "features", "points"];
const zones = ["data", "data", "data", "data", "features", "points"];
const files = stages.map((id, i) => "assets/" + (i === 4 ? "js" : zones[i]) + "/" + id + ".js");
const hash = "#detail/%E6%B5%8B%2F%252F//step/a%20b";
const parts = ["detail", "测/%2F", "", "step", "a b"];
const read = file => fs.readFileSync(file, "utf8");

function fixture(dir) {
  fs.cpSync(source, dir, { recursive: true });
  const file = path.join(dir, manifest);
  let plan = read(file);
  stages.forEach((id, i) => {
    const src = files[i];
    const dest = path.join(dir, src);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    plan = plan.replace('["' + id + '", []]', JSON.stringify([id, [{ src, id }]]));
    const links = i === 3 ? [hash] : [];
    fs.writeFileSync(dest, 'MLKB.' + zones[i] + '.register("' + id +
      '", "throw new Error()", ' + JSON.stringify(links) + ');\n');
  });
  fs.writeFileSync(file, plan.slice(0, plan.indexOf("  start()")) + `
  resolve(value) {
    return JSON.stringify(value) === JSON.stringify(${JSON.stringify(parts)});
  },
  start(initial) {
    const out = document.querySelector('[role="status"]');
    out.textContent = "受控启动";
    out.dataset.initial = JSON.stringify(initial || []);
  }
});`);
}

async function check(dir, label, expected = "", target = "") {
  const requests = [];
  const errors = [];
  class LocalOnly extends ResourceLoader {
    fetch(url, options) {
      if (!url.startsWith(pathToFileURL(dir).href + "/")) {
        requests.push(url);
        return Promise.reject(new Error(url));
      }
      requests.push(path.relative(dir, fileURLToPath(url)));
      return super.fetch(url, options);
    }
  }
  const entry = path.join(dir, "index.html");
  let before;
  const dom = new JSDOM(read(entry), {
    url: pathToFileURL(entry).href + target,
    runScripts: "dangerously",
    resources: new LocalOnly(),
    virtualConsole: new VirtualConsole().on("jsdomError", e => errors.push(e.message)),
    beforeParse(win) { before = new Set(Object.getOwnPropertyNames(win)); }
  });
  const win = dom.window;
  const out = win.document.querySelector('[role="status"]');
  for (let i = 0; i < 200 && !out.dataset.state; i++) {
    if (win.document.readyState === "complete" && !win.MLKB) break;
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  const result = { label, state: out.dataset.state || "未启动", message: out.textContent, requests };
  const allowed = base.concat(files);
  assert.deepEqual(requests, allowed.slice(0, requests.length), label);
  if (expected) {
    assert.notEqual(result.state, "ready", label);
    assert.ok(result.message.includes(expected), JSON.stringify(result) + errors.join());
    assert.equal(out.dataset.initial, undefined);
  } else {
    assert.equal(result.state, "ready", JSON.stringify(result) + errors.join());
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, dir === source ? base : allowed);
    result.globals = Object.getOwnPropertyNames(win).filter(key => !before.has(key));
    assert.deepEqual(result.globals, ["MLKB"]);
    if (dir !== source) {
      assert.deepEqual(JSON.parse(out.dataset.initial), target ? parts : []);
      assert.equal(win.MLKB.fragment.encode(parts), hash);
      assert.deepEqual(Array.from(win.MLKB.fragment.decode(hash)), parts);
      result.registrations = stages.map((id, i) => {
        assert.equal(win.MLKB[zones[i]].get(id), "throw new Error()");
        return zones[i] + "/" + id;
      });
    }
  }
  console.log(JSON.stringify(result));
  win.close();
}

async function run() {
  const tmp = fs.mkdtempSync(path.join(tmpdir(), "t01-"));
  const old = path.join(tmp, "first");
  const copy = path.join(tmp, "中文 空格", "copy");
  try {
    await check(source, "原始外壳");
    fixture(old);
    await check(old, "首次");
    await check(old, "再次");
    fs.cpSync(old, copy, { recursive: true });
    fs.renameSync(old, old + "-unavailable");
    assert.ok(!fs.existsSync(old));
    await check(copy, "迁移及直达", "", hash);
    await check(copy, "错误地址", "#detail/missing", "#detail/missing");
    await check(copy, "错误编码", "#detail/%ZZ", "#detail/%ZZ");

    async function change(label, file, expected, transform) {
      const dest = path.join(copy, file);
      const raw = read(dest);
      if (transform) fs.writeFileSync(dest, transform(raw));
      else fs.unlinkSync(dest);
      await check(copy, label, expected);
      fs.writeFileSync(dest, raw);
    }

    for (const file of base.concat(files)) await change("缺文件 " + file, file, file);
    await change("缺注册", files[2], "缺少注册：details", () => "");
    await change("重复注册", files[0], "重复注册：identity", s => s + s);
    await change("乱序", manifest, "期望 identity", s => s.replace('"identity"', '"text"'));
    await change("错误区域", files[1], "区域错误", s => s.replace(".data.", ".points."));
    await change("悬空目标", files[3], "#detail/missing", s => s.replace(hash, "#detail/missing"));
    await change("外部路径", manifest, "非法资源路径", s => s.replace(files[0], "https://example.invalid/a.js"));
    await change("保留名", manifest, "非法资源路径", s => s.replace(files[0], "assets/data/con.js"));
    await change("脚本出错", files[1], files[1], s => s + "throw Error('test')");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[2] === "--fixture") {
  const dest = fs.mkdtempSync(path.join(tmpdir(), "t01-demo-"));
  fixture(dest);
  console.log(path.join(dest, "index.html"));
} else {
  run().catch(error => { console.error(error); process.exitCode = 1; });
}
