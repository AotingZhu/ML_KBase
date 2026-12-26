"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const read = src => fs.readFileSync("runtime/" + src, "utf8");
const status = { dataset: {} };
const context = vm.createContext({
  location: { hash: "" }, addEventListener() {}, removeEventListener() {},
  getComputedStyle: () => ({ getPropertyValue: () => "1" }),
  document: {
    querySelector: () => status, createElement: () => ({}),
    head: { append(script) {
      context.document.currentScript = script;
      if (script.src === "assets/js/manifest.js") {
        const groups = ["identity","relations","details","text","features","points"].map(s => [s, []]);
        for (const [i,id] of [[0,"identity"],[2,"detail-protocol"]]) {
          groups[i][1].push({ src: "assets/data/" + id + ".js", id });
        }
        context.MLKB.define(groups, { start() {} });
      } else vm.runInContext(read(script.src), context);
      script.onload();
    }}
  }
});
context.window = context;
vm.runInContext(read("assets/js/boot.js"), context);
setImmediate(() => {
  assert.equal(status.dataset.state, "ready", status.textContent);
  const { data, fragment } = context.MLKB;
  const label = "[业务内容占位]";
  const ids = ["甲/ %", "%2F", "/"];
  const points = ids.map(id => ({ id, detailId:"d"+id, name:label, detailTitle:label, summary:label }));
  const identity = data.get("identity")(points, ids.map((targetId,order) =>
    ({targetId, order, dimension:"flow", branch:"x", role:"primary"})));
  const block = (anchor, marks=[]) => ({anchor, kind:"text", source:label.repeat(2), marks});
  const modules = [..."ABCDEFGHI"].map(id => ({id,title:label,blocks:[block(id)],derivation:[]}));
  const details = points.map(({id,detailId},i) => ({pointId:id,detailId,modules:i ? [] : modules}));
  const mark = (type,i,n=0) => ({type,target:["detail",ids[i]],start:n*label.length,end:(n+1)*label.length});
  const code = "  "+label+"\r\n\t"+label+"\n";
  const latex = "\\text{"+label+"}";
  modules[0].blocks = [{kind:"code",anchor:"src",source:code},
    {kind:"latex",anchor:"tex",source:latex,display:"svg-key"},
    block("explain",[mark("mention",1)])];
  modules[1].blocks = [block("again",[mark("mention",1)])];
  modules[3].derivation = [
    {id:"s/",body:[block("a#",[mark("mention",2),mark("formula",1,1)])],
      basis:[block("why",[mark("theorem",2)])]},
    {id:"next",body:[block("b",[mark("formula",1)])],basis:[block("why2",[mark("theorem",2)])]}
  ];
  const build = data.get("detail-protocol");
  const index = build(identity,details);
  const root = ["detail",ids[0]];
  const hash = "#detail/%E7%94%B2%2F%20%25";
  for (const [suffix,encoded,m,s] of [
    [[], "","",""], [["A"],"/A","A",""], [["","s/"],"//s%2F","D","s/"],
    [["","","a#"],"///a%23","D","s/"], [["D","s/","a#"],"/D/s%2F/a%23","D","s/"],
    [["A","","src"],"/A//src","A",""]
  ]) {
    const parts = root.concat(suffix);
    assert.equal(fragment.encode(parts),hash+encoded);
    const decoded = fragment.decode(hash+encoded);
    assert.deepEqual([...decoded],parts);
    assert.deepEqual({...index.locate(decoded)}, {point:pointsResolved(),moduleId:m,stepId:s,anchor:suffix[2]||""});
    console.log("E1",hash+encoded,"→",JSON.stringify([m,s,suffix[2]||""]));
  }
  function pointsResolved() { return identity.resolve(ids[0]); }
  assert.equal(fragment.encode(["detail","%2F"]),"#detail/%252F");
  assert.equal(index.locate(fragment.decode("#detail/%252F")).point.id,"%2F");
  assert.equal(index.locate(fragment.decode("#detail/%2F")).point.id,"/");
  for (const bad of ["#detail/%","#detail/%FF","#detail/","#detail/x/a/b/c/d"]) {
    assert.throws(()=>fragment.decode(bad));
  }
  for (const parts of [["other",ids[0]],["detail","?"],["detail","/","D"],root.concat("J"),
    root.concat("A","s/"),root.concat("D","next","a#"),root.concat("A","","a#"),
    root.concat("D","s/","src"),root.concat("","","?")]) assert.equal(index.resolve(parts),false);
  for (const mutate of [
    d=>d.push(d[0]), d=>d[0].detailId="?", d=>d[0].modules.reverse(),
    d=>d[0].modules[3].derivation[1].id="s/", d=>d[0].modules[8].blocks[0].anchor="src",
    d=>delete d[0].modules[0].blocks[1].display
  ]) {
    const copy = structuredClone(details);
    mutate(copy);
    assert.throws(()=>build(identity,copy));
  }
  console.log("E2 %252F ≠ %2F | 4 编码/格式、9 目标、6 源记录拒绝");
  // 固定对照表，只核验人工标注的这组样本。
  const first = new Map(), refs = [];
  const [one,two] = modules[3].derivation;
  for (const b of [...modules[0].blocks,...modules[1].blocks,...one.body,...one.basis,...two.body,...two.basis]) {
    if (b.kind !== "text") continue;
    for (const {start,end,target,type} of b.marks) {
      assert.equal(b.source.slice(start,end),label);
      const point = index.locate(target).point;
      assert.equal(point.summary,label);
      if (type !== "mention") refs.push([b.anchor,type,point.id]);
      else if (!first.has(point.id)) first.set(point.id,b.anchor);
    }
  }
  assert.deepEqual([...first],[["%2F","explain"],["/","a#"]]);
  assert.deepEqual(refs,[["a#","formula","%2F"],["why","theorem","/"],["b","formula","%2F"],["why2","theorem","/"]]);
  console.log("E3",JSON.stringify([...first]),JSON.stringify(refs));
  const rows = [];
  function row(field,moduleId,stepId,anchor,source,path) {
    const spans = [{start:0,end:source.length,path,offset:0}];
    rows.push({pointId:ids[0],field,moduleId,stepId,anchor,source,spans});
  }
  for (const key of ["name","detailTitle"]) row(key,"","","",points[0][key],[key]);
  for (const [i,m] of modules.entries()) {
    row("moduleTitle",m.id,"","",m.title,["modules",i,"title"]);
    for (const [j,b] of m.blocks.entries()) row(b.kind,m.id,"",b.anchor,b.source,["modules",i,"blocks",j,"source"]);
  }
  for (const [i,step] of [one,two].entries()) for (const key of ["body","basis"]) {
    const b = step[key][0];
    row("text","D",step.id,b.anchor,b.source,["modules",3,"derivation",i,key,0,"source"]);
  }
  for (const r of rows) {
    const [{path,start,end,offset}] = r.spans;
    const original = path.reduce((v,k)=>v[k], r.moduleId ? details[0] : pointsResolved());
    assert.equal(original.slice(offset,offset+end-start),r.source);
    assert(index.resolve(root.concat(r.moduleId,r.stepId,r.anchor)));
  }
  assert.equal(rows.length,26);
  assert.equal(rows.find(r=>r.field==="code").source,code);
  assert.equal(rows.find(r=>r.field==="latex").source,latex);
  assert(rows.find(r=>r.anchor==="a#").source.includes("]["));
  console.log("E4",rows.length,"条原文回查及定位通过",JSON.stringify([code,latex]));
});
