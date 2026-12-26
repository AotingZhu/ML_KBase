"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, "../../..", name), "utf8");
const registry = new Map();
const context = vm.createContext({ MLKB: { data: { register(key, value) {
  assert(!registry.has(key));
  registry.set(key, value);
} } } });
for (const key of ["identity", "relations", "ratings"]) {
  const source = read("runtime/assets/data/" + key + ".js");
  vm.runInContext(source, context, { filename: key + ".js" });
  assert.equal(typeof registry.get(key), "function");
}
const build = registry.get("ratings");
const point = id => ({ id, detailId: "d-" + id, name: "[业务内容占位]",
  detailTitle: "[业务内容占位]", summary: "[业务内容占位]" });
const position = (targetId, dimension, role = "primary", branch = "b") =>
  ({ targetId, dimension, role, branch, order: 1 });
const single = registry.get("identity")([point("K")], [position("K", "flow")]);

// 从冻结表独立读取权重、档位和条件，受控依据描述具体观测，不代评正式材料。
const spec = read("baseline/01-需求规格书-冻结版.md").split("### 4.1 ")[1].split("### 4.3 ")[0];
const table = spec.split(/\r?\n/).filter(s => s.startsWith("| ")).map(s => s.split("|").slice(1, -1).map(x => x.trim()));
const weights = table.filter(([key]) => key.startsWith("REQ-030-")).map(r => parseInt(r[1].split("权重 ")[1]));
const bands = table.filter(r => r.length === 6 && r[0] !== "判定因素");
const rules = table.filter(([key]) => /^[A-F]$/.test(key));
assert.deepEqual(weights, [25, 20, 20, 15, 15, 5]);
assert.equal(weights.reduce((a, b) => a + b), 100);
assert.equal(bands.length, 6);
assert.equal(rules.length, 6);
const facts = [
  ["无后项依赖", "旁注帮助理解后项", "子集 P 以此为起点", "多项主线推导依赖此步", "全部主线均需此基础"],
  ["无关联边", "仅一处相邻", "同模块内多处相连", "跨多个模块有多条边", "多模块之间经此枢纽相连"],
  ["限场景 X", "仅 X 和 Y 可用", "同族方法均可用", "多族方法可用", "各领域的典型场景均可用"],
  ["仅罕见例外使用", "偶发任务使用", "例行任务使用", "每轮多次使用", "各类任务的关键步骤均使用"],
  ["只补充背景", "提供辅助论证", "解释局部步骤 P", "解释多个核心结论", "全部理论推导从此出发"],
  ["无需提示", "一次提示后理解", "多次讲解后可独立继续", "局部后项无法继续", "各主线后项均无法继续"]
];
function row(scores, id = "K", dimensions = { flow: "受控流程记录 P" }) {
  const factors = {};
  bands.forEach(([name, ...options], i) => {
    const score = scores[i];
    factors[name] = { score, band: options[score - 1], basis: facts[i][score - 1] };
  });
  if (scores[5] >= 4) factors.学习难度.obstacle = {
    content: scores[5] === 4 ? "后续步骤 P" : "P、Q 两条后续主线",
    scope: scores[5] === 4 ? "仅分支 X" : "全部分支",
    cause: "未掌握前一步，无法建立下一步的必要输入"
  };
  return { id, dimensions, factors, adjustment: null };
}
const uniform = n => Array(6).fill(n);
const evaluate = r => build(single, [r]).resolve("K");
console.log("E-001 | 冻结表权重", weights.join("+"), "= 100%");
for (let n = 1; n <= 5; n++) {
  const input = row(uniform(n));
  const audit = evaluate(input);
  bands.forEach(([name, ...options], i) => {
    const item = audit.factors[name];
    assert.deepEqual(structuredClone(item), { ...input.factors[name], weight: weights[i] });
    console.log(name, n, options[n - 1], "=", item.band, "|", item.basis, JSON.stringify(item.obstacle ?? null));
  });
}
console.log("E-002 | 六项 → 期望原值/初级 = 实测整数和/原值/初级/终级");
for (const [digits, total, level] of [
  ["111111", 1, "一般"], ["333332", 2.95, "一般"], ["333333", 3, "重要"],
  ["444443", 3.95, "重要"], ["444444", 4, "核心"], ["555555", 5, "核心"]
]) {
  const a = evaluate(row([...digits].map(Number)));
  assert.equal(a.total, total);
  assert.equal(a.initialLevel, level);
  assert.equal(a.finalLevel, level);
  console.log(digits, total.toFixed(2), level, "=", a.weightedSum, a.total.toFixed(2), a.initialLevel, a.finalLevel);
}
// 以 1/20 为单位，独立于实现的百分制。
for (let n = 0; n < 5 ** 6; n++) {
  const scores = Array.from(n.toString(5).padStart(6, "0"), digit => Number(digit) + 1);
  const [a,b,c,d,e,f] = scores;
  const units = 5*a + 4*(b+c) + 3*(d+e) + f;
  const total = units / 20;
  const audit = evaluate(row(scores));
  assert.equal(audit.total, total);
  assert.equal(audit.weightedSum, units * 5);
  assert.equal(audit.initialLevel, total >= 4 ? "核心" : total >= 3 ? "重要" : "一般");
  assert.equal(audit.finalLevel, audit.initialLevel);
}
console.log("15625/15625 原值、整数和及两级别一致");

const gaps = {
  A: "前置数量未体现关键后项 P 没有替代入口",
  B: "关联范围未体现 X 与 Y 之间只有此桥接点",
  C: "使用频率未体现路径 P 的目标必须经过 K",
  D: "频率集中在唯一特例 X，常规路径均不使用",
  E: "原有价值可由 Q 完整替代，单点评分未作替代比较",
  F: "原理解释仅供拓展，两条主线均不依赖此结论"
};
function adjusted(n, codes) {
  const r = row(uniform(n));
  if (codes) {
    const triggers = Array.from(codes, code => ({
      code, basis: "受控对照 " + code, gap: gaps[code], noDoubleCounting: true
    }));
    const conflict = /[ABC]/.test(codes) && /[DEF]/.test(codes);
    r.adjustment = { regularVerified: true, triggers,
      [conflict ? "conflictReason" : "reason"]: triggers.map(t => t.gap).join("；") };
  }
  return r;
}
console.log("E-003 | 逐方向、冲突、边界、同向多项，完整审计");
for (const [n, codes, expected] of [
  [3, "", "重要"], [3, "A", "核心"], [3, "D", "一般"], [3, "AD", "重要"],
  [4, "B", "核心"], [2, "E", "一般"], [2, "ABC", "重要"], [4, "DEF", "重要"]
]) {
  const r = adjusted(n, codes);
  const a = evaluate(r);
  assert.equal(a.finalLevel, expected);
  console.log(codes || "无", "期望", expected, "实测", JSON.stringify(a));
}
for (const [n, same, up, down] of [
  [2, "一般", "重要", "一般"], [3, "重要", "核心", "一般"], [4, "核心", "核心", "重要"]
]) {
  for (let mask = 0; mask < 64; mask++) {
    const selected = rules.filter((_, i) => mask & (1 << i));
    const dirs = new Set(selected.map(r => r[1]));
    const expected = dirs.size !== 1 ? same : dirs.has("上调") ? up : down;
    const input = adjusted(n, selected.map(r => r[0]).join(""));
    const a = evaluate(input);
    assert.equal(a.initialLevel, same);
    assert.equal(a.finalLevel, expected);
    assert.deepEqual(evaluate(input), a);
    if (mask) {
      const key = dirs.size === 2 ? "conflictReason" : "reason";
      assert.equal(a.adjustment[key], input.adjustment[key]);
      selected.forEach((rule, i) => assert.deepEqual(structuredClone(a.adjustment.triggers[i]),
        { ...input.adjustment.triggers[i], condition: rule[2] }));
      input.adjustment.triggers.reverse();
      assert.equal(evaluate(input).finalLevel, expected);
    } else assert.equal(a.adjustment, null);
  }
}
assert.equal(evaluate(adjusted(2, "AA")).finalLevel, "重要");
console.log("3 × 64 组合、重算、逆序及重复 A 均符合预期");

console.log("E-004 | 拒收定位");
let count = 0;
function reject(action, match) {
  assert.throws(action, error => {
    assert.match(error.message, match);
    console.log(++count, error.message);
    return true;
  });
}
function invalid(change, match, r = adjusted(3, "A")) {
  change(r);
  reject(() => evaluate(r), match);
}
for (const [name] of bands) {
  invalid(r => delete r.factors[name], new RegExp(name));
  invalid(r => r.factors[name].basis = " ", /basis/);
  invalid(r => r.factors[name].band = bands[0][1], /band/);
  for (const bad of [0, 6, 2.5, "3", NaN]) invalid(r => r.factors[name].score = bad, /score/);
}
for (const high of [4, 5]) {
  invalid(r => delete r.factors.学习难度.obstacle, /obstacle/, adjusted(high, ""));
  for (const key of ["content", "scope", "cause"]) {
    invalid(r => r.factors.学习难度.obstacle[key] = " ", new RegExp(key), adjusted(high, ""));
  }
}
invalid(r => r.factors.关联性.basis = "[业务内容占位]", /basis/);
invalid(r => r.adjustment.regularVerified = false, /常规评分/);
invalid(r => r.adjustment.triggers = [], /触发依据/);
invalid(r => r.adjustment.triggers[0].code = "G", /code/);
invalid(r => r.adjustment.triggers[0].basis = "", /basis/);
invalid(r => r.adjustment.triggers[0].gap = " ", /gap/);
invalid(r => r.adjustment.triggers[0].gap = r.factors.基础性.basis, /重复计分/);
invalid(r => r.adjustment.triggers[0].noDoubleCounting = false, /重复计分/);
invalid(r => delete r.adjustment.reason, /reason/);
invalid(r => r.adjustment.conflictReason = " ", /conflictReason/, adjusted(4, "DA"));
invalid(r => r.adjustment.triggers[0].direction = -1, /direction/);
for (const key of ["total", "weightedSum", "initialLevel", "finalLevel"]) {
  invalid(r => r[key] = 1, /非法字段/);
}
invalid(r => r.id = "U", /目标不存在/);
invalid(r => r.dimensions.model = "不存在的维度", /非法字段/);
reject(() => build(single, []), /缺少评分 K/);
reject(() => build(single, [adjusted(3, ""), adjusted(4, "")]), /重复评分 K/);

const points = ["K", "P", "Q", "R"].map(point);
const positions = [position("K", "flow"), position("K", "model", "reference"),
  position("K", "model", "reference", "c"), position("P", "model"),
  position("Q", "flow"), position("R", "model"), position("R", "flow")];
const identity = registry.get("identity")(points, positions);
const input = [adjusted(3, "C"), row(uniform(2), "P", { model: "模型 P" }),
  row(uniform(3), "Q"), row(uniform(4), "R", { model: "模型 R", flow: "流程 R" })];
reject(() => build(identity, input), /dimensions.model/);
input[0].dimensions.model = "模型引用记录 M";
reject(() => build(identity, input.slice(0, -1)), /缺少评分 R/);
console.log(count, "项拒收符合预期");
console.log("E-005 | 同一 ID 与关系端点共用最终等级");
const relations = registry.get("relations")(identity, ["REQ-058", "REQ-064"].map(type =>
  ({ fromId: "Q", toId: "P", type, basis: "受控行 " + type, reason: "受控端点 Q、P 对照 " + type })));
const before = JSON.stringify(relations);
const ratings = build(identity, input);
assert.equal(ratings.audit.length, 4);
assert.equal(ratings.resolve("U"), undefined);
assert.equal(ratings.finalLevel("U"), undefined);
const k = ratings.resolve("K");
assert.deepEqual(structuredClone(k.dimensions), input[0].dimensions);
assert.equal(k.initialLevel, "重要");
assert.equal(k.finalLevel, "核心");
for (const pos of [...identity.locations("K"), ...[...identity.locations("K")].reverse()]) {
  assert.equal(ratings.resolve(pos.targetId), k);
  assert.equal(ratings.finalLevel(pos.targetId), "核心");
}
const reduced = registry.get("identity")(points, positions.filter(p => p.branch !== "c").reverse());
assert.deepEqual(build(reduced, input).resolve("K"), k);
assert.deepEqual(Array.from(ratings.audit, r => ratings.finalLevel(r.id)), ["核心", "一般", "重要", "核心"]);
for (const edge of relations) {
  for (const id of [edge.fromId, edge.toId]) {
    assert.equal(ratings.finalLevel(id), id === "P" ? "一般" : "重要");
  }
  console.log(edge.type, edge.fromId, ratings.finalLevel(edge.fromId), edge.toId, ratings.finalLevel(edge.toId));
}
assert.equal(JSON.stringify(relations), before);
input[0].factors.基础性.score = 1;
input[0].adjustment.triggers[0].gap = "更改";
assert.equal(k.factors.基础性.score, 3);
assert.equal(k.adjustment.triggers[0].gap, gaps.C);
function checkFrozen(value) {
  if (!value || typeof value !== "object") return;
  assert(Object.isFrozen(value));
  Object.values(value).forEach(checkFrozen);
}
checkFrozen(ratings);
console.log("4 ID / 7 位置，K 三处同一记录，减少引用及逆序不变，关系未改，深冻结通过", JSON.stringify(k));
console.log("E-006 | 经典脚本注册成功，隔离上下文仅注入 MLKB，未提供网络、DOM 或个人存储");
