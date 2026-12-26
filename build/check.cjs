"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const assert = require("node:assert/strict");
const verify = require("./verify.cjs");
const work = fs.mkdtempSync(path.join(os.tmpdir(), "迁移 T07B "));
const fixtures = path.join(__dirname, "fixtures");
const source = path.join(work, "source");
const replace = path.join(fixtures, "replacement/test-a");
const read = file => fs.readFileSync(file, "utf8");
const parse = file => JSON.parse(read(file));
const copy = (from, to) => fs.cpSync(from, to, { recursive: true });
function hashes(dir) {
  const result = {};
  for (const file of fs.readdirSync(dir, { recursive: true }).sort()) {
    const full = path.join(dir, file);
    if (fs.statSync(full).isFile()) result[file] = createHash("sha256").update(read(full)).digest("hex");
  }
  return result;
}
function run(name, replacement, reject) {
  const out = path.join(work, name);
  const args = [path.join(__dirname, "compile.cjs"), source, out];
  if (replacement) args.push(replacement);
  const child = spawnSync(process.execPath, args, { encoding: "utf8", timeout: 60000 });
  const error = child.stderr.replaceAll(work, "TEMP").replaceAll(__dirname, "build").trim();
  if (reject) {
    assert.equal(child.status, 1, name + " 应拒收 " + error);
    assert.match(error, reject);
    assert(!fs.existsSync(out) && !fs.readdirSync(work).some(f => f.startsWith(name + ".stage-")));
    console.log(name, "PASS 无输出", error.split("\n")[0]);
    return;
  }
  assert.equal(child.status, 0, name + " " + error);
  const audit = parse(path.join(out, "audit.json"));
  const root = path.join(out, "package");
  assert.deepEqual(hashes(root), audit.resources);
  const data = {};
  for (const key of ["catalog", "edges", "details", "records", "anchors", "links", "graphics"]) {
    const file = path.join(root, "assets/data", key + ".js");
    vm.runInNewContext(read(file), { MLKB: { data: { register(id, value) {
      data[id] = JSON.parse(JSON.stringify(value));
    } } } });
  }
  console.log(name, "PASS", JSON.stringify(audit.checks));
  return { root, audit, ...data };
}

async function test() {
  copy(path.join(fixtures, "source"), source);
  const original = hashes(source);
  const before = run("before");
  const after = run("replace", replace);
  assert.deepEqual(hashes(source), original);
  const point = path.join(source, "points/test-a");
  fs.rmSync(point, { recursive: true });
  copy(replace, point);
  const full = run("full");
  assert.deepEqual(full.audit, { ...after.audit, replaced: null });
  assert.deepEqual(hashes(full.root), hashes(after.root));
  assert.equal(after.audit.replaced, "test-a");
  assert.deepEqual(before.details[1], after.details[1]);
  assert.deepEqual(before.records.filter(r => r.pointId === "test-b"), after.records.filter(r => r.pointId === "test-b"));
  const changed = Object.keys(before.audit.resources).filter(f => before.audit.resources[f] !== after.audit.resources[f]);
  assert.deepEqual(changed.sort(), ["anchors", "details", "graphics", "links", "records"].map(k => "assets/data/" + k + ".js"));
  assert.notEqual(before.graphics[0].svg, after.graphics[0].svg);
  assert.equal(after.edges.length, 9);
  assert.equal(after.edges.find(e => e.type === "REQ-059").sources.length, 2);
  assert.deepEqual(before.links.map(l => l.anchor), ["first", "why", "why"]);
  assert.deepEqual(after.links.map(l => [l.type, l.anchor]), [["mention", "second"], ["formula", "why"], ["theorem", "why"]]);
  assert(!JSON.stringify(after.records).includes("旧值"));
  assert(!after.anchors.some(a => a.anchor === "first"));
  const text = after.records.find(r => r.anchor === "second");
  assert.equal(text.source, "新值样本乙");
  assert.equal(text.spans.length, 3);
  assert.equal(after.records.find(r => r.field === "code").source, read(point + "/code/example.txt"));
  assert.equal(after.records.find(r => r.field === "latex").source, read(point + "/latex/math.tex"));
  assert.deepEqual(new Set(after.records.map(r => r.field)),
    new Set(["name", "detailTitle", "moduleTitle", "text", "code", "latex"]));
  for (const record of after.records) {
    const base = ["name", "detailTitle"].includes(record.field)
      ? after.catalog.points.find(p => p.id === record.pointId) : after.details.find(p => p.pointId === record.pointId);
    const value = record.spans.map(({ start, end, offset, path }) =>
      path.reduce((v, k) => v[k], base).slice(offset, offset + end - start)).join("");
    assert.equal(value, record.source);
  }
  console.log("PASS 全量与替换逐文件相同，前后变化", changed.join(", "));
  console.log("PASS 九类关系、双来源进阶、六种全文字段回查、原文保真、首链 A→B、两条推导引用");
  const moved = path.join(work, "中文 迁移包");
  copy(after.root, moved);
  fs.renameSync(after.root, after.root + ".unavailable");
  console.log("迁移 PASS", JSON.stringify(await verify(moved, Object.keys(after.audit.resources), after.audit.checks.registrations)));

  function fault(name, file, mutate, expected) {
    const target = file === "catalog.json" ? source + "/" + file : point + "/" + file;
    const raw = read(target);
    if (file.endsWith(".json")) {
      const value = JSON.parse(raw);
      mutate(value);
      fs.writeFileSync(target, JSON.stringify(value));
    } else fs.writeFileSync(target, mutate(raw));
    run(name, null, expected);
    fs.writeFileSync(target, raw);
  }
  const catalog = (name, mutate, expected) => fault(name, "catalog.json", mutate, expected);
  catalog("缺依赖", c => { c.features[0].src = "assets/js/missing.js"; }, /missing\.js/);
  catalog("归属", c => { c.positions[0].role = "reference"; }, /test-a 无主要归属/);
  catalog("关系", c => { c.relations[0].type = "REQ-067"; }, /无效类型 REQ-067/);
  catalog("前置环", c => { c.relations[1].type = "REQ-058"; }, /必要前置成环/);
  catalog("进阶环", c => {
    c.relations.splice(1, 1);
    c.relations.push({ ...c.relations[0], type: "REQ-059" });
  }, /后续进阶成环/);
  fault("覆盖", "coverage.json", c => { delete c.materials.F; }, /test-a 覆盖缺口 F/);
  fault("锚点", "modules/B.json", m => { m.blocks[0].anchor = "raw"; }, /重复 raw/);
  fault("引用", "modules/D.json", m => { m.derivation[0].basis[0].marks[0].target[4] = "bad"; }, /错属目标.*bad/);
  fault("标注", "modules/B.json", m => { m.blocks[0].marks[1].end = 99; }, /标注区间错误/);
  fault("注册", "registration.json", r => r.capabilities.push("demo"), /能力缺失、重复或错属/);
  fault("伪实现", "demo.js", () => "42", /test-a 注册错误 demo/);
  fault("禁用接口", "compute.js", () => "() => fetch('/x')", /禁用的脚本/);
  fault("越界", "modules/F.json", m => { m.blocks[0].file = "../../test-b/example.txt"; }, /非本点文件/);
  fault("公式", "latex/math.tex", () => "\\input{other}", /非法数学片段/);
  fault("路径", "modules/E.json", m => { m.graphic = "Chart.svg"; }, /图形路径错误/);
  const svg = (name, mutate, expected) => fault(name, "resources/chart.svg", mutate, expected);
  svg("嵌套外链", s => s.replace("url(#clip)", "url(https://example.invalid/a)"), /禁止嵌套资源/);
  svg("跨文件", s => s.replace("#dot", "other.svg#dot"), /禁止跨文件图元/);
  svg("缺图元", s => s.replace("#dot", "#none"), /图元不存在/);
  svg("外部对象", s => s.replace("<defs>", "<defs><foreignObject/>"), /禁止图元/);
  const save = process.argv[2];
  if (save) {
    fs.mkdirSync(save);
    copy(moved, path.join(save, "package"));
    for (const [name, result] of Object.entries({ before, after, full })) {
      fs.writeFileSync(path.join(save, name + ".json"), JSON.stringify(result.audit, null, 2) + "\n");
    }
  }
}
test().finally(() => fs.rmSync(work, { recursive: true, force: true }));
