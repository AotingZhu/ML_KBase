"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const data = new Map();
const context = vm.createContext({ MLKB: { data: {
  register(id, value) {
    assert.ok(!data.has(id));
    data.set(id, value);
  }
} } });
for (const id of ["identity", "relations"]) {
  const filename = path.resolve(__dirname, "../../../runtime/assets/data", id + ".js");
  vm.runInContext(fs.readFileSync(filename, "utf8"), context, { filename });
  assert.equal(typeof data.get(id), "function");
}
const identity = data.get("identity");
const build = data.get("relations");
const point = id => ({ id, name: id, detailTitle: id, summary: id, detailId: "D-" + id });
const position = (targetId, dimension, branch, role = "primary") =>
  ({ targetId, dimension, branch, role, order: 1 });
const points = Array.from("ABCDE", point);
const positions = [
  position("A", "flow", "F"), position("B", "model", "M"),
  position("C", "flow", "F"), position("D", "model", "N"), position("E", "model", "N"),
  position("C", "model", "M", "reference"), position("C", "model", "N", "reference")
];
const ids = identity(points, positions);
const plain = value => JSON.parse(JSON.stringify(value));
const run = rows => build(ids, rows);
const dep = "REQ-058";
const adv = "REQ-059";
const row = (fromId, toId, type = dep) => ({
  fromId, toId, type, basis: "受控/" + type + "/" + fromId + "/" + toId,
  reason: toId + " 是 " + fromId + " 的必要前置"
});
const next = (a, b) => ({ ...row(a, b, adv), reason: b + " 是 " + a + " 的后续进阶" });
function reject(label, action, ...patterns) {
  assert.throws(action, error => {
    for (const pattern of patterns) assert.match(error.message, pattern);
    console.log(label, error.message);
    return true;
  });
}

console.log("E-001 九类显式记录及反向推导");
const cases = [
  ["REQ-058", "当前知识", "必要前置", "B 是 A 的必要前置"],
  ["REQ-059", "当前知识", "后续进阶", "B 是 A 的后续进阶"],
  ["REQ-060", "整体", "组成部分", "B 是 A 的组成部分"],
  ["REQ-061", "并列项", "并列项", "A 与 B 同类并列"],
  ["REQ-062", "相似易混项", "相似易混项", "A 与 B 易混淆"],
  ["REQ-063", "对比替代项", "对比替代项", "A 与 B 可对比"],
  ["REQ-064", "原理", "应用", "B 应用原理 A"],
  ["REQ-065", "上游", "下游", "流程 A 先于 B"],
  ["REQ-066", "原方法", "演化方法", "B 由 A 演化"]
];
for (const [type, fromRole, toRole, reason] of cases) {
  const input = { ...row("A", "B", type), reason };
  const source = { index: 0, derived: false, basis: input.basis, reason };
  const expected = [{ fromId: "A", toId: "B", type, fromRole, toRole, sources: [source] }];
  if (type === dep) {
    expected.push({ fromId: "B", toId: "A", type: adv, fromRole: "当前知识",
      toRole: "后续进阶", sources: [{ ...source, derived: true }] });
  }
  const actual = run([input]);
  input.reason = "已修改";
  assert.deepEqual(plain(actual), expected);
  assert.ok(Object.isFrozen(actual));
  for (const edge of actual) {
    assert.ok(Object.isFrozen(edge) && Object.isFrozen(edge.sources) && edge.sources.every(Object.isFrozen));
  }
  console.log(JSON.stringify(actual));
}

console.log("E-002 位置隔离、流程隔离、单向推导");
assert.deepEqual(plain(ids.model("M").map(p => p.targetId)), ["B", "C"]);
assert.deepEqual(plain(ids.model("N").map(p => p.targetId)), ["D", "E", "C"]);
assert.equal(ids.locations("C").filter(p => p.role === "reference").length, 2);
assert.deepEqual(plain(run([])), []);
console.log("M、N 共同引用 C，D/E 同分支，空输入 → []");
const types = rows => plain(run(rows).map(e => e.type));
assert.deepEqual(types([{ ...row("A", "C", "REQ-065"), reason: "A 在 C 之前" }]), ["REQ-065"]);
assert.deepEqual(types([next("B", "A")]), [adv]);
console.log("仅先后 → REQ-065，单有进阶 → REQ-059");

console.log("E-003 跨维度汇聚、同点对多类型及重复来源");
const rows = [
  row("A", "B"), row("A", "C"), row("B", "D"), row("C", "D"),
  next("B", "A"), { ...row("A", "B"), basis: "受控/复核/AB" },
  { ...row("A", "B", "REQ-062"), reason: "A 与 B 易混淆" }
];
const edges = run(rows);
const signatures = plain(edges.map(e => [e.fromId, e.toId, e.type,
  e.sources.map(s => (s.derived ? "D" : "E") + s.index)]));
assert.deepEqual(signatures, [
  ["A", "B", dep, ["E0", "E5"]], ["A", "C", dep, ["E1"]],
  ["B", "D", dep, ["E2"]], ["C", "D", dep, ["E3"]],
  ["B", "A", adv, ["E4", "D0", "D5"]], ["A", "B", "REQ-062", ["E6"]],
  ["C", "A", adv, ["D1"]], ["D", "B", adv, ["D2"]], ["D", "C", adv, ["D3"]]
]);
for (const edge of edges) {
  for (const source of edge.sources) {
    const original = rows[source.index];
    assert.equal(source.basis, original.basis);
    assert.equal(source.reason, original.reason);
    assert.equal(edge.fromId, source.derived ? original.toId : original.fromId);
    assert.equal(edge.toId, source.derived ? original.fromId : original.toId);
  }
}
for (const [type, target] of [[dep, "D"], [adv, "A"]]) {
  const incoming = edges.filter(e => e.type === type && e.toId === target);
  assert.deepEqual(plain(incoming.map(e => e.fromId)), ["B", "C"]);
  for (const edge of incoming) assert.strictEqual(ids.resolve(edge.toId), ids.resolve(target));
}
assert.equal(ids.locations("A").some(p => p.dimension === "model"), false);
assert.equal(ids.locations("B").some(p => p.dimension === "flow"), false);
assert.equal(ids.locations("C").some(p => p.dimension === "model" && p.role === "primary"), false);
assert.ok(edges.every(e => e.toId !== "E" && e.fromId !== "E" && e.fromId !== e.toId));
console.log("A 仅流程，B/D/E 仅模型，C 流程主、模型仅引用，E 无边。E=显式 D=推导");
console.log(JSON.stringify(signatures));

console.log("E-004 输入拒收");
const ab = row("A", "B");
for (const key of ["basis", "reason"]) {
  for (const value of [undefined, "  ", "[业务内容占位]"]) {
    reject(key, () => run([{ ...ab, [key]: value }]), new RegExp(key));
  }
}
reject("悬空起点", () => run([row("X", "A")]), /fromId.*X/);
reject("悬空终点", () => run([ab, row("B", "X")]), /relations\[1\].*toId.*X/);
reject("引用冒充关系", () => run([row("A", "B", "REQ-067")]), /无效类型 REQ-067/);
reject("伪造来源", () => run([{ ...ab, derived: true }]), /derived/);
reject("篡改角色", () => run([{ ...ab, toRole: "后续进阶" }]), /toRole/);
reject("无主", () => identity(points, positions.slice(1)), /A 无主要归属/);

console.log("E-005 先验依赖，再验进阶并集");
for (const [make, name] of [[row, /必要前置成环/], [next, /后续进阶成环/]]) {
  reject("自环", () => run([make("A", "A")]), name, /A → A .*显式relations\[0\]/);
  reject("多步环", () => run([make("A", "B"), make("B", "C"), make("C", "D"), make("D", "B")]),
    name, /B → C .*显式relations\[1\]/, /C → D .*显式relations\[2\]/, /D → B .*显式relations\[3\]/);
}
reject("合成环", () => run([ab, next("A", "C"), row("B", "C")]),
  /后续进阶成环/, /A → C .*显式relations\[1\]/, /C → B .*推导自relations\[2\]/, /B → A .*推导自relations\[0\]/);
reject("双环优先级", () => run([next("C", "C"), ab, row("B", "A")]), /必要前置成环/);

console.log("E-006 长链");
const chain = Array.from({ length: 12001 }, (_, i) => String(i));
const longIds = identity(chain.map(point), chain.map(id => position(id, "flow", "F")));
const longEdges = build(longIds, chain.slice(1).map((id, i) => row(chain[i], id)));
assert.equal(longEdges.length, 24000);
console.log("12000 段依赖，合计", longEdges.length, "条有效边");
// 独立对照：三点无自环图只可能出现二步环或三步环。
console.log("E-007 三点图穷举");
const pairs = ["AB", "AC", "BA", "BC", "CA", "CB"];
function cyclic(set) {
  return ["AB BA", "AC CA", "BC CB", "AB BC CA", "AC CB BA"]
    .some(loop => loop.split(" ").every(pair => set.has(pair)));
}
const counts = { accepted: 0, dependency: 0, advancement: 0 };
for (let mask = 0; mask < 4096; mask++) {
  const input = [];
  const dependencies = new Set();
  const advancements = new Set();
  for (const [i, pair] of pairs.entries()) {
    const [a, b] = pair;
    if (mask & (1 << i)) {
      input.push(row(a, b));
      dependencies.add(pair);
      advancements.add(b + a);
    }
    if (mask & (1 << (i + 6))) {
      input.push(next(a, b));
      advancements.add(pair);
    }
  }
  if (cyclic(dependencies)) {
    assert.throws(() => run(input), /必要前置成环/);
    counts.dependency++;
  } else if (cyclic(advancements)) {
    assert.throws(() => run(input), /后续进阶成环/);
    counts.advancement++;
  } else {
    const result = run(input);
    assert.equal(result.length, dependencies.size + advancements.size);
    for (const [type, expected] of [[dep, dependencies], [adv, advancements]]) {
      const actual = result.filter(e => e.type === type).map(e => e.fromId + e.toId);
      assert.deepEqual(new Set(actual), expected);
    }
    counts.accepted++;
  }
}
console.log(JSON.stringify(counts));
console.log("PASS", process.version);
