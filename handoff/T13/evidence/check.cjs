"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function registry() {
  const entries = new Map();
  return {
    register(id, value) {
      assert(!entries.has(id));
      entries.set(id, value);
    },
    get: id => entries.get(id)
  };
}

const data = registry();
const features = registry();
function load(file) {
  const script = new vm.Script(fs.readFileSync(file, "utf8"), { filename: file });
  script.runInNewContext({ MLKB: { data, features } });
}
const plain = value => JSON.parse(JSON.stringify(value));
const compare = (actual, expected) => assert.deepEqual(plain(actual), plain(expected));
function report(name, result) {
  if (!result.initial) {
    console.log(name, JSON.stringify(result));
    return;
  }
  const { ids, edges, branches, initial, ...scope } = result;
  console.log(name, JSON.stringify({ ...scope, ids, view: initial.view, expanded: initial.expanded }));
  for (const branch of branches) console.log("  branch", JSON.stringify(branch));
  for (const c of initial.coordinates) console.log("  coordinate", JSON.stringify(c));
  for (const e of edges) console.log("  edge", JSON.stringify(e));
}
const edgeId = e => [e.fromId, e.toId, e.type.slice(4)].join("/");
const names = values => Array.from(values).sort().join("");
const all = graph => graph.branches.map(b => b.key);

const pkg = "build/controlled/package/assets/data/";
for (const name of ["identity", "catalog", "locations", "edges", "grades"]) load(pkg + name + ".js");
const source = "runtime/assets/js/graphs.js";
assert.doesNotMatch(fs.readFileSync(source, "utf8"),
  /\b(?:import|export|fetch|XMLHttpRequest|Worker|SharedWorker|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|eval|Function|require|innerHTML|outerHTML)\b|(?:https?|file):\/\/|\.\.\/|<object|Math\.random/);
load(source);
const { build, visible } = features.get("graphs");
const input = data.get("edges");
const before = JSON.stringify(input);
const sample = build(data.get("locations"), input);
const modelSample = sample.dimension("model");
compare(modelSample.ids, ["test-a", "test-b"]);
compare(modelSample.edges, input);
assert.equal(new Set(input.map(e => e.type)).size, 9);
assert.equal(sample.dimension("flow").edges.length, 0);
compare(sample.references().initial.coordinates.map(c => c.position), data.get("catalog").positions);
compare(sample.prerequisite("test-a").edges, [input[0]]);
compare(sample.advancement("test-b").edges, [input[1]]);
assert.equal(input[1].sources.length, 2);
for (const level of ["核心", "重要", "一般"]) {
  const ids = data.get("grades").filter(g => g.finalLevel === level).map(g => g.id);
  compare(visible(modelSample, { include: id => ids.includes(id) }).ids, ids);
}
assert.equal(JSON.stringify(input), before);
assert(!Object.isFrozen(input[0]));
report("E01 T07B model", modelSample);

// 只由 T03/T04 生成受控输入。早引用晚主归属、重复引用、同名异维分支。
for (const name of ["identity", "relations"]) {
  const file = "runtime/assets/data/" + name + ".js";
  assert.equal(fs.readFileSync(file, "utf8"), fs.readFileSync(pkg + name + ".js", "utf8"));
  if (name === "relations") load(file);
}
const point = id => ({ id, detailId: "d" + id, name: id, detailTitle: id, summary: id });
const position = (targetId, dimension, branch, order, role = "primary") =>
  ({ targetId, dimension, branch, order, role });
const positions = [
  position("B", "flow", "末", 7, "reference"),
  position("R", "flow", "同名", 0),
  position("A", "flow", "同名", 1, "reference"),
  position("B", "flow", "同名", 2, "reference"),
  position("A", "flow", "末", 5),
  position("D", "flow", "末", 6),
  position("C", "model", "同名", 1),
  position("B", "model", "同名", 0),
  position("A", "model", "另", 1, "reference"),
  position("Z", "model", "另", 0)
];
const identity = data.get("identity")([..."RABCDZ"].map(point), positions);
function row(fromId, toId, type = "058") {
  return { fromId, toId, type: "REQ-" + type, basis: "受控 " + fromId + toId + type, reason: "方向核对" };
}
const rows = [
  row("R","B"), row("R","A"), row("B","C"), row("A","C"), row("C","D"),
  row("R","Z","059"), row("A","B","060"), row("A","B","066"), row("A","B","060"),
  row("A","R","059"), row("B","D","065")
];
const edges = data.get("relations")(identity, rows);
const make = () => build(identity, edges);
const graphs = make();
const flow = graphs.dimension("flow");
const model = graphs.dimension("model");
const refs = graphs.references();
const pre = graphs.prerequisite("R");
const adv = graphs.advancement("D");

function check(name, g, ids, expected, rebuilt) {
  assert.equal(names(g.ids), ids);
  const list = Array.from(g.edges, edgeId).sort();
  assert.deepEqual(list, expected ? expected.split(" ").sort() : []);
  for (const e of g.edges) compare(e, edges.find(original => edgeId(original) === edgeId(e)));
  compare(g, rebuilt);
  assert.equal(new Set(g.initial.coordinates.map(c => c.x + "," + c.y)).size, g.initial.coordinates.length);
  assert(Object.isFrozen(g.initial.view) && Object.isFrozen(g.initial.expanded));
  assert(g.initial.coordinates.every(Object.isFrozen));
  assert.throws(() => g.ids.push("other"), /extensible|read only/);
  if (g.edges.length) assert.throws(() => { g.edges[0].sources[0].basis = ""; }, /read only/);
  report(name, g);
}
check("E02 flow", flow, "ABDR", "R/A/058 R/B/058 A/R/059 B/R/059 A/B/060 A/B/066 B/D/065", make().dimension("flow"));
check("E02 model", model, "ABCZ", "A/C/058 B/C/058 C/A/059 C/B/059 A/B/060 A/B/066", make().dimension("model"));
check("E03 references", refs, "ABCDRZ", "", make().references());
check("E04 prerequisite", pre, "ABCDR", "R/A/058 R/B/058 A/C/058 B/C/058 C/D/058", make().prerequisite("R"));
check("E04 advancement", adv, "ABCDRZ", "D/C/059 C/A/059 C/B/059 A/R/059 B/R/059 R/Z/059", make().advancement("D"));
const grid = g => g.initial.coordinates.map(c => [c.id, c.x, c.y]);
compare(grid(flow), [["R",0,0],["B",0,1],["A",1,0],["D",1,1]]);
compare(grid(model), [["B",0,0],["C",0,1],["Z",1,0],["A",1,1]]);
compare(grid(pre), [["R",0,0],["A",1,0],["B",1,1],["C",2,0],["D",3,0]]);
compare(grid(adv), [["D",0,0],["C",1,0],["A",2,0],["B",2,1],["R",3,0],["Z",4,0]]);
compare(refs.initial.coordinates.map(c => c.position), [1,2,3,4,5,0,7,6,9,8].map(i => positions[i]));
assert.equal(new Set(all(refs)).size, 4);
for (const c of refs.initial.coordinates) {
  compare(JSON.parse(c.key), [c.position.dimension, c.position.branch]);
  assert.equal(c.id, c.position.targetId);
}
assert.equal(flow.edges.find(e => e.type === "REQ-060").sources.length, 2);
compare(adv.edges.find(e => e.fromId === "A").sources.map(s => s.derived), [false,true]);
compare(graphs.prerequisite("Z").ids, ["Z"]);
compare(graphs.advancement("R").ids, ["R","Z"]);

function snapshot(g, options) {
  const view = visible(g, options);
  return { ids: names(view.ids), edges: Array.from(view.edges, edgeId).sort(), marks: view.coordinates.length };
}
for (const g of [flow, model, refs]) {
  const full = JSON.stringify(g);
  for (const branch of g.branches) {
    const expanded = all(g).filter(k => k !== branch.key);
    const view = visible(g, { expanded });
    const remaining = positions.filter(p => (!g.dimension || p.dimension === g.dimension) &&
      (p.branch !== branch.branch || p.dimension !== branch.dimension));
    assert.equal(names(view.ids), names(new Set(remaining.map(p => p.targetId))));
    if (g === refs) {
      assert(view.coordinates.every(c => c.key !== branch.key));
      assert.equal(view.coordinates.length, remaining.length);
    }
    report("E05 close " + (g.dimension || g.kind) + " " + branch.key, snapshot(g, { expanded }));
  }
  compare(visible(g).ids, g.ids);
  compare(visible(g).edges, g.edges);
  assert.equal(JSON.stringify(g), full);
}
compare(visible(refs, { expanded: [], temporaryIds: ["B"] }).coordinates.map(c => c.id), ["B","B","B"]);

for (const [g, layers, shared, end, initialEdges] of [
  [pre, ["ABR","ABCR","ABCDR"], "C", "D", ["R/A/058","R/B/058"]],
  [adv, ["CD","ABCD","ABCDR","ABCDRZ"], "R", "Z", ["D/C/059"]]
]) {
  const full = JSON.stringify(g);
  const initial = snapshot(g);
  assert.deepEqual(initial.edges, initialEdges);
  const expanded = new Set(g.initial.expanded);
  for (const expected of layers) {
    const view = snapshot(g, { expanded });
    assert.equal(view.ids, expected);
    report("E06 expand " + g.kind, view);
    for (const b of g.branches) if (expected.includes(b.fromId)) expanded.add(b.key);
  }
  const open = snapshot(g, { expanded });
  assert.equal(open.edges.length, g.edges.length);
  for (const from of ["A","B"]) {
    expanded.delete(g.branches.find(b => b.fromId === from && b.toId === shared).key);
    const folded = snapshot(g, { expanded });
    assert.equal(folded.ids, from === "A" ? open.ids : layers[layers.length - 3]);
    assert(!folded.edges.some(id => id.startsWith(from + "/" + shared + "/")));
    assert.equal(folded.edges.length, open.edges.length - (from === "A" ? 1 : 3));
    report("E06 close " + from + " → " + shared, folded);
  }
  const link = g.edges.find(e => e.toId === end);
  const options = { expanded, include: id => id === "B", temporaryEdges: [link, {}], temporaryIds: ["outside"] };
  const temp = snapshot(g, options);
  assert.equal(temp.ids, names(["B", shared, end]));
  assert.deepEqual(temp.edges, [edgeId(link)]);
  report("E06 temporary " + g.kind, temp);
  assert.equal(snapshot(g, { expanded: all(g), include: id => id !== shared }).ids, open.ids.replace(shared, ""));
  assert.deepEqual(snapshot(g), initial);
  compare(g.initial.view, { scale: 1, x: 0, y: 0 });
  assert.equal(JSON.stringify(g), full);
  report("E06 restore " + g.kind, initial);
}

// 直接边跨层，另有来自不可达点的入边。布局深度不能代替可见性。
const shortcut = build(identity, data.get("relations")(identity, [
  row("R","A"), row("A","C"), row("R","C"), row("B","C")
])).prerequisite("R");
compare(grid(shortcut), [["R",0,0],["A",1,0],["C",2,0]]);
assert.deepEqual(snapshot(shortcut), { ids: "ACR", edges: ["R/A/058","R/C/058"], marks: 3 });
report("E07 shortcut", snapshot(shortcut));
const isolated = data.get("identity")([point("I")], [
  position("I", "flow", "f", 0), position("I", "model", "m", 0)
]);
const solo = build(isolated, []);
compare(solo.references().ids, ["I"]);
assert.equal(solo.references().initial.coordinates.length, 2);
for (const g of [solo.prerequisite("I"), solo.advancement("I")]) {
  assert.deepEqual(snapshot(g), { ids: "I", edges: [], marks: 1 });
  compare(g.initial.expanded, []);
}
const flowOnly = data.get("identity")([point("I")], [position("I", "flow", "f", 0)]);
compare(build(flowOnly, []).dimension("model").ids, []);
report("E07 isolated", { dualPrimary: snapshot(solo.references()), emptyDimension: "model" });
assert.throws(() => graphs.dimension("global"), /无效维度/);
assert.throws(() => graphs.advancement("?"), /不存在/);
for (const change of [{ sources: [] }, { sources: [{ ...edges[0].sources[0], basis: " " }] },
  { type: "REQ-067" }, { toId: "outside" }]) {
  assert.throws(() => build(identity, [{ ...edges[0], ...change }]), /关系或来源无效/);
}
report("E07 rejected", ["dimension","root","no sources","blank basis","REQ-067","unknown endpoint"]);

const n = 12001;
const ids = Array.from({ length: n }, (_, i) => String(i));
const long = data.get("identity")(ids.map(point), ids.map(id => position(id, "flow", "链", +id)));
const chains = build(long, data.get("relations")(long, ids.slice(1).map(id => row(String(+id - 1), id))));
for (const g of [chains.prerequisite("0"), chains.advancement(ids.at(-1))]) {
  assert.equal(g.initial.coordinates.at(-1).x, n - 1);
  assert.equal(visible(g, { expanded: all(g) }).edges.length, n - 1);
  assert.equal(visible(g).ids.length, 2);
  report("E08 " + g.kind, { nodes: g.ids.length, depth: n - 1, restored: visible(g).ids });
}
console.log("PASS T13 controlled", process.version);
