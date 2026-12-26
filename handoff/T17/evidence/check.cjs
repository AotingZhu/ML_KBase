// T17 仅核对前置版本和受控边界。无正式输入，不写出数据集。
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const base = "b3b70063e01bd88ef94025b114741599a2c17754";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const api = {};
for (const task of ["T03", "T04", "T05"]) {
  const manifest = JSON.parse(fs.readFileSync('handoff/' + task + '/' + task + '-交接清单.json'));
  assert.equal(manifest.status, "completed");
  const commit = git("log", "-1", "--format=%H", base, "--", "handoff/" + task);
  git("merge-base", "--is-ancestor", commit, base);
  git("diff", "--exit-code", manifest.baseline_versions.requirement.split("@ ")[1], base, "--", "baseline", "execution");
  for (const path of manifest.required_files) {
    const data = fs.readFileSync(path);
    git("diff", "--exit-code", commit, "--", path);
    if (manifest.sha256[path]) assert.equal(createHash("sha256").update(data).digest("hex"), manifest.sha256[path]);
    if (path.endsWith(".js")) {
      vm.runInNewContext(data.toString(), { MLKB: { data: { register(key, fn) { api[key] = fn; } } } });
      console.log(manifest.task_version, commit, path, manifest.sha256[path]);
    }
  }
}
console.log("输入树", base, git("ls-tree", "--name-only", base).split("\n"));
const point = id => ({id, name:id, detailTitle:id, summary:id, detailId:"test-" + id});
const pos = (targetId, dimension, role) => ({targetId, dimension, role, order:1, branch:"test"});
const p = "primary", r = "reference", n = null;
for (const pair of [[p,p],[p,r],[p,n],[r,r],[r,n],[n,n]]) {
  for (const [a,b] of [pair, [...pair].reverse()]) {
    const rows = [a && pos("X","flow",a), b && pos("X","model",b)].filter(Boolean);
    const build = () => api.identity([point("X")], rows);
    if (!pair.includes(p)) assert.throws(build, /无主要归属/);
    else {
      const idx = build();
      assert.equal(idx.flow.length, Number(!!a));
      assert.equal(idx.model("test").length, Number(!!b));
      assert.equal(idx.locations("X").length, rows.length);
      for (const row of [...idx.flow, ...idx.model("test")]) {
        assert.equal(row.role, row.dimension === "flow" ? a : b);
        assert.equal(idx.resolve(row.targetId).detailId, "test-X");
      }
    }
    console.log(a,b,pair.includes(p) ? "接受" : "拒收");
  }
}
for (const dim of ["flow","model"]) {
  const row = pos("X",dim,p);
  assert.throws(() => api.identity([point("X")],[row,row]), /同维多主/);
}
console.log("同维多主 两维均拒收");
const idx = api.identity([point("X"),point("Y")],[pos("X","flow",p),pos("Y","model",p)]);
const edge = (fromId,toId,type) => ({fromId,toId,type:"REQ-0"+type,basis:"test",reason:"test"});
const dep = edge("X","Y",58);
const edges = api.relations(idx,[dep]);
assert.equal(edges.length,2);
assert.ok(edges.some(e => e.type === "REQ-059" && e.fromId === "Y" && e.toId === "X" && e.sources[0].derived && e.sources[0].index === 0));
assert.throws(() => api.relations(idx,[dep,edge("Y","X",58)]), /必要前置成环/);
assert.throws(() => api.relations(idx,[dep,edge("X","Y",59)]), /后续进阶成环/);
console.log("单条前置及反推通过，前置环和显式与推导进阶并集环分别拒收");
// 从冻结表取档位，以独立权重计算预期值。
const spec = fs.readFileSync("baseline/01-需求规格书-冻结版.md","utf8");
const bands = spec.split("**评分标准**")[1].split("**加权总分 S**")[0]
  .split("\n").filter(line => line.startsWith("| ")).slice(1)
  .map(line => line.split("|").slice(1,-1).map(cell => cell.trim()));
assert.equal(bands.length,6);
const single = api.identity([point("X")],[pos("X","flow",p),pos("X","model",r)]);
function verify(scores) {
  const factors = {};
  bands.forEach(([name,...options],i) => {
    assert.equal(options.length,5);
    const score = scores[i];
    factors[name] = {score, band:options[score-1], basis:"test"};
    if (i === 5 && score >= 4) factors[name].obstacle = {content:"test",scope:"test",cause:"test"};
  });
  const row = {id:"X", dimensions:{flow:"test",model:"test"}, factors, adjustment:null};
  const result = api.ratings(single,[row]);
  const sum = scores.reduce((s,v,i) => s + v * [25,20,20,15,15,5][i],0);
  const expected = sum >= 400 ? "核心" : sum >= 300 ? "重要" : "一般";
  assert.equal(result.audit.length,1);
  assert.equal(result.resolve("X").total, sum/100);
  assert.equal(result.resolve("X").initialLevel, expected);
  assert.equal(result.finalLevel("X"), expected);
  return [sum/100, expected];
}
for (let i=0; i<6; i++) {
  for (let s=1; s<=5; s++) verify(bands.map((_,j) => j===i ? s : 1));
}
console.log("30 档受控取值和加权复算一致");
for (const s of [3,4]) {
  for (const last of [s-1,s]) console.log(...verify([s,s,s,s,s,last]));
}
console.log("仅受控验证，正式批次、逐 ID 位置、关系与评分审计均未核实");
