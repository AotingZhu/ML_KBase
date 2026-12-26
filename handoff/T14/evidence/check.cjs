"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const expected = require("./expected.json");

const source = fs.readFileSync("runtime/assets/js/paths.js", "utf8");
assert.doesNotMatch(source, /\b(import|export|fetch|XMLHttpRequest|Worker|WebSocket|localStorage|sessionStorage|indexedDB|caches|document)\b|https?:/);

function load(timers) {
  const features = new Map();
  const context = vm.createContext({ ...timers, MLKB: {
    features: { register: (name, api) => features.set(name, api) }
  } });
  vm.runInContext(fs.readFileSync("runtime/assets/js/graphs.js", "utf8"), context);
  vm.runInContext(source, context);
  return { ...features.get("graphs"), ...features.get("paths") };
}

// 受控时钟，强制每次 yield 都交还调用方。
const timers = new Map();
let token = 0, clock = 0;
const runtime = load({
  performance: { now: () => clock += 10 },
  setTimeout(fn) { timers.set(++token, fn); return token; },
  clearTimeout(id) { timers.delete(id); }
});
function tick() {
  assert.equal(timers.size, 1);
  const [[id, fn]] = timers;
  timers.delete(id);
  fn();
}

function edge(fromId, toId, n, index, derived = false) {
  return { fromId, toId, type: "REQ-0" + n, sources: [
    { index, derived, basis: "受控边" + index, reason: "方向与来源对照" }
  ] };
}
const rows = [
  edge("A","B",66,0), edge("B","E",61,1), edge("C","E",63,2),
  edge("A","C",62,3), edge("B","C",64,4), edge("B","D",65,5),
  edge("A","X",65,6), edge("X","Z",64,7),
  edge("A","B",60,8), edge("A","B",60,9), edge("B","A",60,10)
];
for (const [a,b] of ["RS","SQ","SP","QM","PM","MN"]) {
  const index = rows.length;
  rows.push(edge(a,b,58,index), edge(b,a,59,index,true));
}
const positions = (ids, dimension) => Array.from(ids, (targetId, i) => ({
  targetId, dimension, branch: dimension === "model" ? "model" : dimension + i,
  role: dimension === "flow" && targetId === "B" ? "reference" : "primary"
}));
const locations = {
  flow: positions("ABCDEBZRSQP", "flow"),
  modelBranches: ["model"],
  model: () => positions("ABXZMN", "model"),
  resolve: id => "ABCDEZXRSPQMN".includes(id)
};
function graphs(edges) {
  const g = runtime.build(locations, edges);
  return { flow: g.dimension("flow"), model: g.dimension("model"),
    prerequisite: g.prerequisite("R"), advancement: g.advancement("N"), refs: g.references() };
}
const full = graphs(rows);
const reversed = graphs([...rows].reverse());
const query = runtime.createQuery();
const encode = p => p.ids[0] + p.steps.map(s => "-" + s.type.slice(-2) + "-" + s.toId).join("");

function collect(graph, a, b, interrupt = false) {
  const paths = [];
  let terminal, slices = 0;
  const h = query(graph, a, b, (result, handle) => {
    if (result.status !== "path") {
      terminal = result;
      return;
    }
    assert.equal(handle.state, "waiting");
    assert.equal(timers.size, 0);
    assert.equal(result.ids[0], a);
    assert.equal(result.ids.at(-1), b);
    assert.equal(result.length, result.ids.length - 1);
    assert.equal(new Set(result.ids).size, result.ids.length);
    result.steps.forEach((s,i) => {
      assert.equal(s.fromId, result.ids[i]);
      assert.equal(s.toId, result.ids[i+1]);
      assert.ok(s.edges.length);
      for (const e of s.edges) {
        assert.ok(graph.edges.includes(e));
        assert.equal(s.type, e.type);
        assert.ok((e.fromId === s.fromId && e.toId === s.toId) ||
          (graph.kind === "dimension" && e.fromId === s.toId && e.toId === s.fromId));
      }
    });
    paths.push(result);
  });
  while (h.state !== "finished") {
    if (h.state === "waiting") {
      h.resume();
      assert.equal(timers.size, 0);
      h.next();
      h.next();
    }
    if (interrupt) {
      h.pause();
      h.next();
      assert.equal(timers.size, 0);
      assert.equal(h.state, "paused");
      h.resume();
      h.resume();
    }
    tick();
    slices++;
  }
  assert.equal(timers.size, 0);
  if (paths.length) assert.equal(terminal.status, "done");
  else if (terminal.status !== "invalid") assert.equal(terminal.message, "无有效路径");
  return { paths, slices, status: terminal.status, list: paths.map(encode) };
}

assert.throws(() => query(full.refs, "A", "B", () => {}), /完整图/);
assert.throws(() => query(runtime.visible(full.flow), "A", "B", () => {}), /完整图/);
assert.equal(collect(full.flow, "A", "X").status, "invalid");
assert.equal(full.flow.initial.coordinates.filter(p => p.id === "B").length, 1);
assert.equal(locations.flow.filter(p => p.targetId === "B").length, 2);
console.log("E01 classic script, scope scan, references/projection/outside endpoint rejected, B references 2 -> 1 ID");
for (const [key, want] of Object.entries(expected)) {
  const [kind,a,b] = key.split(" ");
  const graph = full[kind];
  const result = collect(graph,a,b);
  assert.deepEqual(result.list, want);
  assert.equal(result.status, want.length ? "done" : "unreachable");
  const hidden = { expanded: [], include: () => false };
  assert.equal(runtime.visible(graph,hidden).ids.length, 0);
  const again = collect(graph,a,b,true);
  assert.deepEqual(again.list, want);
  assert.deepEqual(collect(reversed[kind],a,b).list, want);
  if (want.length) {
    const p = result.paths[0];
    const shown = runtime.visible(graph, { ...hidden, temporaryIds: p.ids,
      temporaryEdges: p.steps.flatMap(s => s.edges) });
    assert.deepEqual(new Set(shown.ids), new Set(p.ids));
    assert.ok(p.steps.every(s => s.edges.every(e => shown.edges.includes(e))));
    assert.equal(runtime.visible(graph,hidden).ids.length, 0);
  }
  console.log("E02", key, result.status, JSON.stringify(result.list), "pause/resume", again.slices, "reversed rows OK");
}
const originals = collect(full.flow,"E","A").paths[0].steps[1].edges;
const provenance = Array.from(originals, e => e.fromId + ">" + e.toId + "#" + e.sources[0].index);
assert.deepEqual(provenance, ["A>B#8","A>B#9","B>A#10"]);
assert.ok(collect(full.advancement,"M","R").paths[0].steps.every(s => s.edges[0].sources[0].derived));
assert.equal(runtime.visible(full.prerequisite).ids.join(""), "RS");
assert.equal(runtime.visible(full.advancement).ids.join(""), "NM");
const polluted = { ...full.flow, edges: [...rows, edge("A","Z",67,90)] };
assert.equal(collect(polluted,"A","Z").status, "unreachable");
for (const [kind,a,b] of [["prerequisite","N","S"],["advancement","R","M"]]) {
  assert.equal(collect({ ...full[kind], edges: rows },a,b).status, "unreachable");
}
for (let n = 58; n <= 66; n++) {
  const pair = [edge("A","B",n,0)];
  if (n === 58) pair.push(edge("B","A",59,0,true));
  const graph = runtime.build(locations,pair).dimension("flow");
  assert.deepEqual(collect(graph,"B","A").list, pair.map(e => "B-" + e.type.slice(-2) + "-A"));
}
console.log("E03 all nine types in reverse, B>A 060", provenance.join(","), "initial RS/NM, derived 059, outside/067/wrong type excluded");

// 独立枚举：直接逐行双向匹配，不用被测邻接、距离、剪枝或栈。仅用于小图。
function oracle(graph,a,b) {
  const all = new Set();
  function visit(ids, code) {
    const last = ids.at(-1);
    if (last === b) { all.add(code); return; }
    for (const e of graph.edges) {
      const next = e.fromId === last ? e.toId :
        graph.kind === "dimension" && e.toId === last ? e.fromId : null;
      if (next && !ids.includes(next)) visit([...ids,next], code + "-" + e.type.slice(-2) + "-" + next);
    }
  }
  visit([a],a);
  const order = s => s.replace(/-(\d\d)-(\w)/g, "$2$1");
  const sorted = [...all].sort((x,y) => order(x) < order(y) ? -1 : 1);
  if (sorted.length) {
    const shortest = Math.min(...sorted.map(s => s.length)); // 单字符 ID、两位类型
    sorted.unshift(...sorted.splice(sorted.findIndex(s => s.length === shortest),1));
  }
  return sorted;
}
let count = 0, total = 0;
for (const graph of [full.flow,full.model,full.prerequisite,full.advancement]) {
  for (const a of graph.ids) for (const b of graph.ids) if (a !== b) {
    const want = oracle(graph,a,b);
    assert.deepEqual(collect(graph,a,b).list, want);
    count++;
    total += want.length;
  }
}
console.log("E04 all ordered pairs", count, "paths", total, "exact order OK");

const events = [];
const old = query(full.flow,"A","E",p => events.push(encode(p)));
while (!events.length) tick();
old.next();
for (let i = 0; i < 5; i++) tick();
old.pause();
const mid = query(full.model,"A","Z",() => assert.fail("stale path"));
tick();
const late = [...timers.values()][0];
const last = query(full.prerequisite,"N","S",p => events.push(p.status));
late();
old.resume();
old.next();
mid.resume();
assert.equal(old.state, "cancelled");
assert.equal(mid.state, "cancelled");
while (last.state !== "finished") tick();
assert.deepEqual(events, [expected["flow A E"][0],"unreachable"]);
console.log("E05 paused continuation and pending query cancelled, late callback ignored", events.join(","));

async function stress() {
  const { createQuery } = load({ performance, setTimeout, clearTimeout });
  const start = createQuery();
  async function run(graph, a, b, length, size) {
    let turns = 0, received = 0;
    const seen = new Set();
    const timer = setInterval(() => turns++, 0);
    try {
      await new Promise((resolve,reject) => {
        start(graph,a,b,(r,h) => {
          try {
            if (r.status === "done") return resolve();
            assert.equal(r.length,length);
            received++;
            seen.add(JSON.stringify(r.ids));
            h.next();
          } catch (err) { reject(err); }
        });
      });
    } finally { clearInterval(timer); }
    assert.equal(received,size);
    assert.equal(seen.size,size);
    assert.ok(turns > 0);
  }
  const ids = Array.from({ length: 12001 }, (_, i) => String(i));
  await run({ kind: "prerequisite", ids, edges: ids.slice(1).map((id,i) => edge(ids[i],id,58,i)) },
    "0","12000",12000,1);
  const layers = [["s"], ...Array.from({ length: 10 }, (_,i) => ["a"+i,"b"+i]), ["t"]];
  const edges = [];
  for (let i = 1; i < layers.length; i++) {
    for (const a of layers[i-1]) for (const b of layers[i]) edges.push(edge(a,b,59,edges.length));
  }
  await run({ kind: "advancement", ids: layers.flat(), edges }, "s","t",11,1024);
  console.log("E06 real timers interleaved, depth 12000 x 1, depth 11 x 1024");
}
stress().catch(e => { console.error(e); process.exitCode = 1; });
