"use strict";
// 仅制作端受控验证。使用真实 T05 及受控身份、材料引用，不加载学习入口。
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = file => fs.readFileSync(path.resolve(__dirname, "../../..", file), "utf8");
const spec = read("baseline/01-需求规格书-冻结版.md");
const registry = new Map();
for (const name of ["ratings", "coverage"]) {
  const source = read("runtime/assets/data/" + name + ".js");
  vm.runInNewContext(source, { MLKB: { data: { register(id, fn) {
    assert.equal(id, name);
    registry.set(id, fn);
  } } } });
}
const build = registry.get("coverage");
const codes = [..."ABCDEFGHI"];
const levels = ["核心", "重要", "一般"];
const counts = [9, 7, 3];
const conditions = {
  D: ["sourceUnclear"], E: ["visualRelation"], F: ["reproducible", "codeHelps"],
  G: ["clearScenario", "independentValue"], H: ["confusable", "similar", "alternative"],
  I: ["motivation", "limits", "improvement"]
};
const factors = Object.fromEntries(Object.entries({
  基础性: "部分内容的基础", 关联性: "模块内部多处关联", 普适性: "适用一类方法",
  实用性: "常规使用", 理论价值: "解释局部原理", 学习难度: "理解困难但不阻碍后续学习"
}).map(([key, band]) => [key, { score: 3, band, basis: "受控第三档 " + key }]));
function ratings(ids) {
  const identity = {
    flow: ids.map(targetId => ({ targetId, dimension: "flow" })),
    modelBranches: [], resolve: id => ids.includes(id)
  };
  return registry.get("ratings")(identity, ids.map(id => ({
    id, dimensions: { flow: "受控路径" }, factors,
    adjustment: id === 1 ? null : {
      regularVerified: true, reason: "受控单向调整",
      triggers: [{ code: id === 0 ? "A" : "F", basis: "受控特殊条件",
        gap: "受控额外事实", noDoubleCounting: true }]
    }
  })));
}
const all = ratings([0, 1, 2]);
const single = levels.map((_, id) => ratings([id]));
function sample(id) {
  const items = {}, materials = {}, facts = {};
  for (const [i, code] of codes.entries()) {
    const item = items[code] = { basis: "受控核对 " + code };
    if (i < counts[id]) {
      item.applicable = true;
      materials[code] = "controlled/" + code;
    } else {
      for (const key of conditions[code]) item[key] = false;
    }
  }
  for (const key of ["adjustable", "observable", "explanationInsufficient", "staticInsufficient",
    "joint", "numeric", "representative"]) facts[key] = { value: false, basis: "受控条件 " + key };
  return { id, items, materials, facts };
}
function inspect(row, ready = true) {
  const result = build(single[row.id], [row]);
  const point = result.resolve(row.id);
  assert.equal(result.ready, ready, JSON.stringify(point.gaps));
  assert.equal(point.ready, ready);
  return point;
}
const batch = build(all, [sample(2), sample(0), sample(1)]);
assert.equal(batch.ready, true);
assert.equal(batch.resolve("unknown"), undefined);
console.log("E-001 受控 ID / T05 初始→最终 / A～I");
for (const { id, initialLevel } of all.audit) {
  const point = batch.resolve(id);
  assert.equal(initialLevel, "重要");
  assert.equal(point.finalLevel, levels[id]);
  assert.equal(point, batch.audit.find(row => row.id === id));
  const flags = [];
  for (const [i, code] of codes.entries()) {
    const item = point.items[code];
    assert.ok(spec.includes("| " + code + " · " + item.name + " | AC-0" + (18 + i) + " | " + item.depth + " |"));
    const line = spec.split("\n").find(l => l.startsWith("| " + code + " " + item.name + " |"));
    const flag = item.mandatory ? "必备" : "按需";
    assert.equal(line.split("|")[id + 2].trim(), flag);
    assert.equal(item.required, item.mandatory);
    if (!item.mandatory) assert.ok(spec.includes("| " + code + " " + item.name + " | " + item.condition + " |"));
    flags.push(flag);
  }
  assert.equal(flags.filter(f => f === "必备").length, counts[id]);
  console.log(id, initialLevel + "→" + point.finalLevel, flags.join(" "), counts[id]);
}
console.log("E-002 按需真值表，首字段为最低位，1 应提供，0 可省略");
for (const id of [1, 2]) {
  for (const code of codes.slice(counts[id])) {
    const keys = conditions[code];
    let actual = "";
    for (let mask = 0; mask < 2 ** keys.length; ++mask) {
      const row = sample(id);
      keys.forEach((key, i) => row.items[code][key] = Boolean(mask & (1 << i)));
      const needed = "HI".includes(code) ? mask !== 0 : mask === 2 ** keys.length - 1;
      if (needed) {
        assert.deepEqual([...inspect(row, false).missingMaterials], [code]);
        row.materials[code] = "controlled/" + code;
      }
      const point = inspect(row);
      const item = point.items[code];
      assert.equal(item.status, needed ? "应提供" : "可省略");
      assert.equal(item.reason, null);
      if (code === "D") assert.equal(point.stepReading, needed);
      if (code === "E") assert.equal(point.visualization, needed);
      actual += Number(item.required);
    }
    console.log(levels[id], code, keys.join(","), actual);
    for (const key of [...keys, "basis"]) {
      const row = sample(id);
      delete row.items[code][key];
      const point = inspect(row, false);
      assert.equal(point.items[code].required, null);
      assert.ok(point.gaps.some(gap => gap.includes(code + "." + key)));
    }
  }
}
const exception = sample(0);
delete exception.materials.D;
exception.items.D = { applicable: false, basis: "受控定义由约定直接给出，无从已知条件推出的结论", objectiveVerified: true };
const exempt = inspect(exception);
assert.equal(exempt.items.D.status, "不适用");
assert.equal(exempt.items.D.reason, exception.items.D.basis);
assert.equal(exempt.stepReading, false);
console.log("E-003 核心 D", exempt.items.D.status, exempt.items.D.reason);
for (const basis of ["", " ", "不适用", "不适用。", "[业务内容占位]", "缺少材料", "材料未提供", "暂无资料"]) {
  const row = structuredClone(exception);
  row.items.D.basis = basis;
  assert.equal(inspect(row, false).items.D.required, null);
}
for (const reference of ["材料缺失", "controlled/D"]) {
  const row = structuredClone(exception);
  row.materials.D = reference;
  assert.equal(inspect(row, false).items.D.required, null);
}
delete exception.items.D.objectiveVerified;
inspect(exception, false);
const absent = sample(0);
delete absent.materials.A;
absent.materials.B = "[业务内容占位]";
absent.materials.C = "材料缺失";
assert.deepEqual([...inspect(absent, false).missingMaterials], ["A", "B", "C"]);
assert.equal(inspect(absent, false).items.A.status, "应提供");
assert.throws(() => build(all, [sample(0)]), /缺少覆盖 1/);
assert.throws(() => build(all, [sample(1), sample(1)]), /重复覆盖 1/);
assert.throws(() => build(all, [{ ...sample(0), id: 4 }]), /最终等级 4/);
assert.throws(() => build(all, [{ ...sample(0), finalLevel: "一般" }]), /禁止指定/);
console.log("拒收空泛例外、未核实例外、例外与材料冲突、材料缺口 A/B/C、漏点、重复、未知 ID、覆盖等级注入");

function interaction(id, dynamic, adjustable, observable, insufficient) {
  const row = sample(id);
  if (id === 2) {
    row.items.E.visualRelation = true;
    row.materials.E = "controlled/E";
  }
  row.facts.staticInsufficient.value = dynamic;
  row.facts.adjustable.value = adjustable;
  row.facts.observable.value = observable;
  row.facts.explanationInsufficient.value = insufficient;
  row.facts.parameterCount = 10;
  row.facts.hasThreshold = true;
  if (dynamic) row.demo = { type: "continuous", basis: "受控连续变化" };
  return row;
}
const bits = [false, true];
console.log("E-004 受控清单 ID / 静态不足 可调 可观察 三级附加 / 动态 调参 合并双要求 推导阅读");
for (const id of [0, 1, 2]) {
  for (const d of bits) for (const a of bits) for (const o of bits) for (const x of bits) {
    const point = inspect(interaction(id, d, a, o, x));
    const p = a && o && (id !== 2 || x);
    assert.equal(point.dynamic, d);
    assert.equal(point.parameters, p);
    assert.equal(point.stepReading, id !== 2);
    assert.equal(!!point.parameterFeatures, p);
    assert.equal(!!point.demoControls, d);
    if (p && d) {
      assert.equal(point.combinedRequirements.process, true);
      assert.equal(point.combinedRequirements.realtimeFeedback, true);
    } else assert.equal(point.combinedRequirements, null);
    console.log(id, [d, a, o, x].map(Number).join(""), [point.dynamic, point.parameters,
      !!point.combinedRequirements, point.stepReading].map(Number).join(""));
  }
}
const noVisual = sample(2);
for (const key of ["adjustable", "observable", "explanationInsufficient", "staticInsufficient"]) {
  noVisual.facts[key].value = true;
}
assert.equal(inspect(noVisual).dynamic, false);
assert.equal(inspect(noVisual).parameters, true);
noVisual.materials.D = "controlled/D";
assert.equal(inspect(noVisual).stepReading, true);
console.log("E-005 独立 联合 精确 预设 复位");
for (const joint of bits) for (const numeric of bits) for (const preset of bits) {
  const row = interaction(0, false, true, true, false);
  row.facts.joint.value = joint;
  row.facts.numeric.value = numeric;
  row.facts.representative.value = preset;
  const features = inspect(row).parameterFeatures;
  assert.deepEqual({ ...features }, { independent: true, joint, preciseInput: numeric, presets: preset, reset: true });
  console.log(Object.values(features).map(Number).join(" "));
}
console.log("演示类型 播放暂停原位继续 步骤跳转");
for (const [type, playPauseResume, jump] of [
  ["continuous", true, false], ["steps", true, true], ["mixed", true, true], ["manual", false, false]
]) {
  const row = interaction(2, true, true, true, true);
  row.demo = { type, basis: "受控类型 " + type };
  const point = inspect(row);
  assert.deepEqual({ ...point.demoControls }, { ...row.demo, playPauseResume, jump });
  assert.equal(point.stepReading, false);
  console.log(type, Number(playPauseResume), Number(jump));
}
for (const key of Object.keys(sample(2).facts)) {
  const row = interaction(2, true, true, true, true);
  delete row.facts[key];
  assert.ok(inspect(row, false).gaps.some(gap => gap.includes("facts." + key)));
}
const unknown = interaction(2, true, true, true, true);
delete unknown.demo;
assert.ok(inspect(unknown, false).gaps.some(gap => gap.includes("demo")));
console.log("PASS T06 受控规则，未核实正式内容、控件与平台");
