"use strict";

// 受控验证。只在制作端运行，不加载正式数据或公共入口。
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const script = path.resolve(__dirname, "../../../runtime/assets/data/identity.js");
let build;
vm.runInNewContext(fs.readFileSync(script, "utf8"), {
  MLKB: { data: { register(key, value) {
    assert.equal(key, "identity");
    assert.equal(build, undefined);
    build = value;
  } } }
}, { filename: script });
assert.equal(typeof build, "function");
console.log("受控验证", process.version, "MLKB.data / identity");

const label = "[业务内容占位]";
function point(id) {
  return { id, name: label, detailTitle: label, summary: label, detailId: "D-" + id };
}
function pos(dimension, branch, order, role, targetId = "K") {
  return { dimension, branch, order, role, targetId };
}
const P = "primary", R = "reference", N = null;
function reject(name, points, positions, expected) {
  assert.throws(() => build(points, positions), error => {
    assert.match(error.message, expected);
    console.log(name, "拒收", error.message);
    return true;
  });
}

console.log("E-001 流程 / 模型");
for (const [left, right, allowed] of [
  [P, P, true], [P, R, true], [P, N, true],
  [R, R, false], [R, N, false], [N, N, false]
]) {
  for (const [flow, model] of [[left, right], [right, left]]) {
    const name = (flow || "无") + " / " + (model || "无");
    const rows = [];
    if (flow) rows.push(pos("flow", "F", 1, flow));
    if (model) rows.push(pos("model", "M", 1, model));
    if (!allowed) {
      reject(name, [point("K")], rows, /points\[0\] K 无主要归属/);
      continue;
    }
    const index = build([point("K")], rows);
    assert.deepEqual([...index.flow, ...index.model("M")].map(row => row.role),
      rows.map(row => row.role));
    assert.equal(index.locations("K").length, rows.length);
    assert.deepEqual([...index.modelBranches], model ? ["M"] : []);
    console.log(name, "允许", index.locations("K").length, "个位置");
  }
}

console.log("E-002 非法输入及定位");
const k = point("K");
const f = pos("flow", "F", 1, P);
for (const dim of ["flow", "model"]) {
  reject(dim, [k], [pos(dim, "A", 1, P), pos(dim, "B", 2, P)],
    /positions\[1\].*B → K 同维多主.*positions\[0\].*A → K/);
}
reject("悬空引用", [k], [f, pos("model", "M", 1, R, "X")], /positions\[1\] model\/M → X 目标不存在/);
reject("无效标识编码", [point("\uD800")], [], /points\[0\]\.id 无法编码/);
reject("重复身份", [k, k], [f], /points\[1\] 重复 ID K.*points\[0\]/);
reject("同点两详情", [k, { ...k, detailId: "D2" }], [f], /重复 ID K/);
reject("多值详情", [{ ...k, detailId: ["D1", "D2"] }], [f], /points\[0\].detailId/);
reject("详情被复用", [k, { ...point("B"), detailId: k.detailId }], [f], /重复详情 D-K/);
reject("位置覆盖详情", [k], [f, { ...f, role: R, detailId: "D2" }], /positions\[1\].detailId/);
reject("位置覆盖等级", [k], [{ ...f, level: "L" }], /positions\[0\].level/);
reject("独立无主", [k, point("B")], [f], /points\[1\] B 无主要归属/);
reject("错误维度", [k], [{ ...f, dimension: "other" }], /维度无效/);
reject("错误归属", [k], [{ ...f, role: "other" }], /归属类型无效/);
reject("无效次序", [k], [{ ...f, order: NaN }], /positions\[0\].order/);
reject("空分支", [k], [{ ...f, branch: " " }], /positions\[0\].branch/);
for (const key of Object.keys(k)) {
  reject("缺少 " + key, [{ ...k, [key]: "" }], [f], new RegExp("points\\[0\\]\\." + key + " "));
}

console.log("E-003 双路径、实际来源、共享目标");
const rows = [
  pos("model", "M2", 10, R), pos("flow", "F3", 10, R),
  pos("model", "M1", 2, R), pos("flow", "F2", 2, P),
  pos("model", "M2", 1, P, "B"), pos("flow", "F1", 1, P, "C"),
  pos("model", "M2", 3, R), pos("flow", "F2", 3, R)
];
const index = build([k, point("B"), point("C")], rows);
function verify(name, actual, expected) {
  assert.deepEqual(Array.from(actual, row => ({ ...row })), expected.map(i => rows[i]));
  console.log(name, JSON.stringify(actual));
}
assert.deepEqual([...index.modelBranches], ["M2", "M1"]);
verify("flow", index.flow, [5, 3, 7, 1]);
verify("M1", index.model("M1"), [2]);
verify("M2", index.model("M2"), [4, 6, 0]);
verify("K 反查", index.locations("K"), [0, 1, 2, 3, 6, 7]);
verify("B 反查", index.locations("B"), [4]);
verify("C 反查", index.locations("C"), [5]);
const all = [...index.flow, ...index.model("M1"), ...index.model("M2")];
const target = index.resolve("K");
assert.deepEqual({ ...target }, k);
const details = new Map([["D-K", { token: "D" }]]);
const evaluation = new Map([["K", { score: "S", finalLevel: "L", coverage: "C" }]]);
const shared = all.filter(row => row.targetId === "K");
assert.equal(shared.length, 6);
for (const row of shared) {
  assert.ok(index.locations("K").includes(row));
  const resolved = index.resolve(row.targetId);
  assert.equal(resolved, target);
  assert.equal(details.get(resolved.detailId), details.get("D-K"));
  assert.equal(evaluation.get(resolved.id), evaluation.get("K"));
}
console.log("K", shared.length, "处共用", target.detailId, JSON.stringify(evaluation.get(target.id)));

console.log("E-004 稳定性与隔离");
assert.equal(index.resolve("X"), undefined);
assert.equal(index.model("X").length, 0);
assert.equal(index.locations("X").length, 0);
for (const value of [index, index.flow, index.modelBranches, index.model("M2"),
  index.locations("K"), target, ...all]) assert.ok(Object.isFrozen(value));
rows[0].targetId = "X";
k.id = "X";
assert.equal(index.locations("K")[0].targetId, "K");
assert.equal(target.id, "K");
const id = "控/制%01";
const renamed = build([{ ...point(id), name: label + "2" }], [pos("model", "__proto__", 99, P, id)]);
assert.equal(renamed.resolve(renamed.model("__proto__")[0].targetId).id, id);
console.log("未知目标无回落，输入修改不影响索引，特殊标识原样解析");
console.log("PASS");
