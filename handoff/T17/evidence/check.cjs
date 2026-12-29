// 仓库根执行。默认只读，比对所有版本化产物。--write 仅在全部核对后写入。
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const root = "handoff/T17";
const version = "T17-v1";
const base = "7ea8826955eed9ecc8c11b1177e046afada9c5e8";
const read = path => fs.readFileSync(path, "utf8");
const json = path => JSON.parse(read(path));
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
const sha = data => createHash("sha256").update(data).digest("hex");
const equal = assert.deepEqual;
const text = (...args) => args.forEach(s => assert(typeof s === "string" && s.trim() && !s.includes("[业务内容占位]"), String(s)));
const unique = (rows, key) => {
  const result = new Map(rows.map(row => [key(row), row]));
  equal(result.size, rows.length);
  return result;
};
function counts(rows) {
  const result = {};
  for (const key of rows) result[key] = (result[key] || 0) + 1;
  return result;
}
const rules = {};
for (const task of ["T03","T04","T05"]) {
  const m = json('handoff/' + task + '/' + task + '-交接清单.json');
  equal(m.status, "completed");
  const commit = git("log","-1","--format=%H",base,"--","handoff/"+task);
  git("merge-base","--is-ancestor",commit,base);
  git("diff","--exit-code",m.baseline_versions.requirement.split("@ ")[1],base,"--","baseline");
  for (const path of m.required_files) {
    git("diff","--exit-code",commit,"--",path);
    const src = read(path);
    if (m.sha256[path]) equal(sha(src),m.sha256[path]);
    if (path.endsWith(".js")) {
      // 在本进程内给经典脚本提供独立的注册区。
      new Function("MLKB", src)({data:{register(key,fn){rules[key]=fn;}}});
      console.log(m.task_version,commit,path,sha(src));
    }
  }
}
const inputs = fs.readdirSync(root+"/input").filter(f => /^05-0[1-9]-/.test(f)).sort();
equal(inputs.length,9);
const notes = read(root+"/input/"+inputs[8]);
for (const file of inputs) {
  const path = root+"/input/"+file;
  const blob = git("hash-object",path);
  equal(blob,git("rev-parse",base+":"+path));
  if (file !== inputs[8]) assert(notes.split("\n").some(line => line.includes(file) && line.includes(blob)));
}
console.log("05-01～09 版本一致",base);
const books = JSON.parse(execFileSync("python3",[__dirname+"/read.py"],{maxBuffer:32*1024*1024}));
const [info,flow,model,rel,score,refs] = Object.values(books);
const all = info.知识点基础信息;
const points = all.map(({id,detailId,name,detailTitle,summary})=>({id,detailId,name,detailTitle,summary}));
const positions = [...flow.正式位置数据,...model.正式位置数据];
const identity = rules.identity(points,positions);
const ids = unique(all,r=>r.id);
equal(counts(all.map(x=>x.batch)),{B1:108,B2:42,B3:17});
const sources = unique(refs.来源总表,r=>r.来源ID);
equal(sources.size,19);
equal(new Set(info.参考来源目录.map(x=>x.source_id)),new Set(sources.keys()));
function sourceIds(s) {
  const list = [...new Set(s.match(/SRC-[A-Z0-9-]+/g))].sort();
  for (const id of list) assert(sources.has(id),id);
  return list;
}
const plan = read(root+"/input/"+inputs[0]);
const branches = Object.fromEntries(identity.modelBranches.map(k=>[k,identity.model(k)]));
const stages = [...new Set(identity.flow.map(p=>p.branch))];
equal(stages,Array.from(plan.matchAll(/^\d+\. (.+)$/gm),m=>m[1]).slice(0,8));
equal(identity.modelBranches,plan.split("### 4.2")[1].split("05A 不生成")[0].split("\n")
  .filter(line=>line.startsWith("- ")).map(s=>s.slice(2)));
equal([identity.flow.length,identity.modelBranches.length,model.正式位置数据.length],[131,13,214]);
for (const rows of [identity.flow,...Object.values(branches)]) {
  rows.forEach((row,i)=>equal(row.order,i+1));
}
const index = {version,base,flow:identity.flow,model:branches,byId:{}};
const dimensions = {flow,model};
const lookups = {};
for (const [dim,book] of Object.entries(dimensions)) {
  lookups[dim]=unique(book.逐点归属核查,r=>r.知识点ID);
  equal(lookups[dim].size,ids.size);
  equal(book.可读知识目录.length,book.正式位置数据.length);
  book.正式位置数据.forEach((p,i)=>{
    const r=book.可读知识目录[i], point=identity.resolve(p.targetId);
    equal(p,{dimension:dim,branch:r.所属环节或模型,order:r.学习顺序,role:r.主要归属或引用,targetId:r.知识点ID});
    equal([r.所属维度,r.中文名称,r.详情标识],[dim,point.name,point.detailId]);
    equal(r.实际分支及层级路径,p.branch+" / 第"+p.order+"项");
    text(r.位置安排依据,r.主要归属或引用理由);
  });
}
equal(refs.知识点来源映射.length,336);
for (const p of all) {
  const {id,batch,detailId} = p;
  equal(detailId,"detail-"+id);
  text(p.core_definition,p.scope_boundary,p.inclusion_basis,p.summary,p.name,p.detailTitle);
  const mapping = refs.知识点来源映射.filter(r=>r.知识点ID===id);
  const mapped = mapping.map(r=>r.来源ID).sort();
  equal(mapped,sourceIds(p.reference_sources));
  assert(mapped.length);
  for (const r of mapping) {
    equal(r.知识点名称,p.name);
    text(r.具体支持内容,r.核查状态);
  }
  const audit=index.byId[id]={batch,detailId,sourceIds:mapped,locations:identity.locations(id),absent:{}};
  for (const dim of Object.keys(dimensions)) {
    const rows=(dim==="flow"?identity.flow:Object.values(branches).flat()).filter(x=>x.targetId===id);
    equal(rows,audit.locations.filter(x=>x.dimension===dim));
    const r=lookups[dim].get(id);
    equal([r.中文名称,r.详情标识,r.本维度是否出现],[p.name,detailId,rows.length?"是":"否"]);
    const label=role=>rows.filter(x=>x.role===role).map(x=>x.branch+"（order="+x.order+"）").join("；")||"无";
    equal([r.主要归属位置,r.实际引用位置],[label("primary"),label("reference")],id);
    if (!rows.length) {
      text(r.未出现原因或适用依据);
      audit.absent[dim]=r.未出现原因或适用依据;
    }
    for (const pos of rows) equal(identity.resolve(pos.targetId).detailId,detailId);
  }
}
console.log("身份与批次",ids.size,counts(all.map(x=>x.batch)),"流程",stages.length,identity.flow.length,"模型",identity.modelBranches.length,model.正式位置数据.length);
console.log("位置角色",counts(positions.map(r=>r.dimension+"/"+r.role)),"确认不出现",counts(Object.values(index.byId).flatMap(x=>Object.keys(x.absent))));
console.log("主题来源",sources.size,refs.知识点来源映射.length,"逐点章节定位未核实");

// T04 先验必要前置，再验进阶并集。按三元组关联工作簿，不用行号猜 R/D/E 编号。
const relations=rel.显式关系数据;
const edges=rules.relations(identity,relations);
const key=e=>[e.fromId,e.toId,e.type].join("/");
const expected=unique(rel.有效关系全集,key);
const detail=unique(rel.关系审核明细,r=>r.关系记录编号);
const derived=unique(rel.推导关系,r=>r.来源显式关系记录编号);
const evidence=unique(refs.知识关系依据索引,r=>r.关系记录标识);
equal([relations.length,detail.size,derived.size,expected.size,evidence.size,edges.length],[451,451,244,693,693,693]);
unique(rel.推导关系,r=>r.推导记录编号);
unique(edges,key);
const trace={};
const diffs=[];
const cross=e=>!identity.locations(e.fromId).some(a=>identity.locations(e.toId).some(b=>a.dimension===b.dimension));
for (const row of edges) {
  const e=expected.get(key(row)), eid=e.有效记录编号;
  const proof=evidence.get(eid);
  equal([row.fromRole,row.toRole],[e.fromRole,e.toRole]);
  equal([e.fromName,e.toName],[ids.get(e.fromId).name,ids.get(e.toId).name]);
  equal([proof.起点ID,proof.终点ID,proof.关系类型],[e.fromId,e.toId,e.type]);
  const origins=row.sources.map(s=>{
    const r=rel.关系审核明细[s.index], rid=r.关系记录编号;
    const x=relations[s.index];
    equal([x.fromId,x.toId,x.type,x.basis,x.reason],[r.起点ID,r.终点ID,r.关系类型,s.basis,s.reason]);
    equal([r.起点名称,r.终点名称,r.关系成立依据],[ids.get(x.fromId).name,ids.get(x.toId).name,x.basis]);
    equal(r.双方角色,expected.get(key(x)).fromRole+" / "+expected.get(key(x)).toRole);
    text(r.适用的双方推荐理由,r.知识来源及定位,x.reason);
    assert([x.fromId,x.toId].every(id=>r.知识来源及定位.includes("05-02/"+id)));
    const refs05=sourceIds(x.basis);
    const origin={record:rid,sourceIds:refs05,recommendation:r.适用的双方推荐理由};
    if (!s.derived) {
      equal(key(x),key(row));
      const indexed=sourceIds(proof.来源ID或推理依据);
      if (indexed.join()!==refs05.join()) diffs.push({eid,rid,indexed,refs05});
      if (!refs05.length) equal([x.type,proof.依据类型],["REQ-065","课程设计判断"]);
      equal(r.跨维度情况==="严格跨维度",cross(row),rid);
      return origin;
    }
    const d=derived.get(rid);
    equal([x.type,row.type,row.fromId,row.toId],["REQ-058","REQ-059",x.toId,x.fromId]);
    equal([key(d),d.来源basis,d.来源reason],[key(row),s.basis,s.reason]);
    text(d.推导依据,...refs05);
    assert(refs05.length);
    return {...origin,derivedRecord:d.推导记录编号,derivation:d.推导依据};
  });
  equal(origins.map(x=>x.derivedRecord||x.record).join("；"),e.来源记录编号);
  equal(origins.map(x=>x.derivedRecord?"推导":"显式").join("+"),e.来源类型);
  trace[eid]={key:key(row),strictCrossDimension:cross(row),indexBasis:proof.来源ID或推理依据,origins};
}
equal(Object.keys(trace).length,693);
equal(diffs,[{eid:"E384",rid:"R384",indexed:["SRC-ESL","SRC-ISLR"],refs05:["SRC-ESL","SRC-ISLR","SRC-SK"]}]);
console.log("显式",relations.length,"推导",derived.size,"有效",edges.length,counts(edges.map(r=>r.type)));
console.log("合并",Object.keys(trace).filter(k=>trace[k].origins.length>1),"来源差异",diffs);
console.log("严格跨维度",counts(edges.filter(cross).map(x=>x.type)));

// 独立拓扑复核。所有入边保留，输出跨维与汇聚的记录编号以便回查。
function graph(type) {
  const rows=edges.filter(x=>x.type===type);
  const incoming=new Map(points.map(p=>[p.id,[]]));
  const outgoing=new Map(points.map(p=>[p.id,[]]));
  for (const x of rows) {
    incoming.get(x.toId).push(expected.get(key(x)).有效记录编号);
    outgoing.get(x.fromId).push(x.toId);
  }
  const degrees=new Map([...incoming].map(([id,list])=>[id,list.length]));
  const order=[...ids.keys()].filter(id=>!degrees.get(id));
  for (const id of order) {
    for (const dest of outgoing.get(id)) {
      degrees.set(dest,degrees.get(dest)-1);
      if (!degrees.get(dest)) order.push(dest);
    }
  }
  equal(order.length,ids.size,type);
  const joins=Object.fromEntries([...incoming].filter(([,list])=>list.length>1));
  const crossEdges=rows.filter(cross).map(x=>expected.get(key(x)).有效记录编号);
  console.log(type,"拓扑节点",order.length,"汇聚",Object.keys(joins).length,"跨维边",crossEdges);
  return {order,joins,crossEdges};
}
const prerequisite=graph("REQ-058");
const advancement=graph("REQ-059");
const loss=prerequisite.joins["ml-loss-function"];
for (const id of ["E183","E452"]) {
  assert(loss.includes(id));
  equal(trace[id].key.split("/")[1],trace.E091.key.split("/")[0]);
}
console.log("跨维前置汇聚",loss,"继续沿",trace.E091.key);

// 从 01 原表读取五档原文。独立用整数加权，与汇总、依据索引、T05 输入和输出交叉比对。
const spec=read("baseline/01-需求规格书-冻结版.md");
const rubric=spec.split("**评分标准**")[1].split("**加权总分 S**")[0].split("\n")
  .filter(line=>line.startsWith("| ")).slice(1).map(line=>line.split("|").slice(1,-1).map(x=>x.trim()));
equal(rubric.map(row=>row.length),[6,6,6,6,6,6]);
const ratings=score.T05输入数据.map(row=>{
  const input=JSON.parse(row.T05完整输入对象JSON);
  equal(input.id,row.ID);
  return input;
});
const grades=rules.ratings(identity,ratings);
const summaries=unique(score.知识点评分汇总,r=>r.ID);
const factors=unique(score.六因素评分明细,r=>r.ID+"/"+r.因素);
const proofs=unique(refs.评分依据索引,r=>r.知识点ID+"/"+r.评分因素);
const dimRows=unique(score.维度评分依据,r=>r.ID+"/"+r.维度);
const obstacles=unique(score.学习难度高分依据,r=>r.ID);
equal([summaries.size,factors.size,proofs.size,dimRows.size,obstacles.size,grades.audit.length],[167,1002,1002,261,13,167]);
equal(score.特殊调级记录,[]);
const verification=[];
const scopeNotes=[];
const weights=[25,20,20,15,15,5];
const bands=sum=>sum>=400?"核心":sum>=300?"重要":"一般";
for (const {id,name} of points) {
  const result=grades.resolve(id);
  const summary=summaries.get(id);
  equal(summary.名称,name);
  for (const dim of ["flow","model"]) {
    const rows=identity.locations(id).filter(x=>x.dimension===dim);
    const row=dimRows.get(id+"/"+dim);
    if (!rows.length) {
      equal(row,undefined);
      continue;
    }
    equal([row.名称,row.评分参考依据],[name,result.dimensions[dim]]);
    for (const pos of rows) {
      assert(row.评分参考依据.includes(pos.branch));
      equal(grades.resolve(pos.targetId),result);
    }
    for (const role of ["primary","reference"]) {
      assert(row.评分参考依据.includes(role+"="+rows.filter(p=>p.role===role).length+"处"),id);
    }
  }
  const citations={};
  const values=rubric.map(([factor,...options],i)=>{
    const k=id+"/"+factor;
    const row=factors.get(k), ref=proofs.get(k), item=result.factors[factor];
    const value=row.分值;
    assert(Number.isInteger(value) && value>=1 && value<=5,k);
    equal([row.名称,row.权重,row.档位原文,summary[factor]],[name,weights[i],options[value-1],value],k);
    equal([item.score,item.band,item.basis,item.weight],[value,row.档位原文,row.具体依据,weights[i]],k);
    equal(ref.判断依据,row.具体依据,k);
    citations[factor]=sourceIds(row.依据来源);
    assert(citations[factor].length);
    equal(sourceIds(ref.对应知识关系或来源),citations[factor],k);
    return value;
  });
  if (values[5]>=4) {
    const h=obstacles.get(id);
    equal([h.名称,h.学习难度分值],[name,values[5]]);
    const obstacle=result.factors.学习难度.obstacle;
    equal([obstacle.content,obstacle.cause],[h.受阻的后续内容,h.形成障碍的原因]);
    if (obstacle.scope!==h.影响范围) {
      equal(obstacle.scope,h.影响范围.replace(/^直接受阻的后续知识/,"直接后续知识"),id);
      scopeNotes.push({id,input:obstacle.scope,evidence:h.影响范围});
    }
    for (const target of h.受阻的后续内容.split("、")) {
      assert(edges.some(x=>x.fromId===id && (x.type==="REQ-059" && ids.get(x.toId).name===target ||
        x.type==="REQ-064" && x.sources.some(s=>s.basis.includes(target)))),id+" "+target);
    }
  } else equal(obstacles.has(id),false);
  const sum=values.reduce((s,x,i)=>s+weights[i]*x,0);
  const expectedGrade=[sum,sum/100,bands(sum),bands(sum)];
  equal([summary.调级条件,summary.调级状态,result.adjustment],["无","保持初始等级",null],id);
  equal([summary.整数加权和,summary.原始总分,summary.初始等级,summary.最终等级],expectedGrade,id);
  equal([result.weightedSum,result.total,result.initialLevel,result.finalLevel],expectedGrade,id);
  verification.push({id,values,weightedSum:sum,initialLevel:bands(sum),finalLevel:bands(sum),citations});
}
console.log("维度依据",dimRows.size,"因素",factors.size,"难度高分",obstacles.size,"调级",score.特殊调级记录.length);
console.log("复算一致",verification.length,counts(verification.map(v=>v.finalLevel)));
equal(scopeNotes.length,8);
console.log("高分范围同义措辞",scopeNotes.map(x=>x.id));

// 独立测试对象只存在于本函数，不向正式数据添加位置或边。
function controls(api) {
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
  const shared = api.identity([point("X"),point("Y")],["X","Y"].flatMap(id=>[
    pos(id,"flow",p),pos(id,"model",r)
  ]));
  assert.equal(api.relations(shared,[]).length,0);
  for (const type of [65,59]) assert.equal(api.relations(shared,[edge("X","Y",type)]).length,1);
  console.log("共同引用、同分支、流程先后和单向进阶均未额外生成边");
  const dep = edge("X","Y",58);
  const edges = api.relations(idx,[dep]);
  assert.equal(edges.length,2);
  assert.ok(edges.some(e => e.type === "REQ-059" && e.fromId === "Y" && e.toId === "X" && e.sources[0].derived && e.sources[0].index === 0));
  assert.throws(() => api.relations(idx,[dep,edge("Y","X",58)]), /必要前置成环/);
  assert.throws(() => api.relations(idx,[dep,edge("X","Y",59)]), /后续进阶成环/);
  console.log("单条前置及反推通过，前置环和显式与推导进阶并集环分别拒收");
  const bands = rubric;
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
    const sum = scores.reduce((s,v,i) => s + v * weights[i],0);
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
  const factors=Object.fromEntries(bands.map(([name,...opts])=>[name,{score:3,band:opts[2],basis:"test"}]));
  const trigger=code=>({code,basis:"test",gap:"special",noDoubleCounting:true});
  const adjust=a=>api.ratings(single,[{id:"X",dimensions:{flow:"test",model:"test"},factors,adjustment:a}]).finalLevel("X");
  const up={regularVerified:true,triggers:[trigger("A"),trigger("C")],reason:"test"};
  assert.equal(adjust(up),"核心");
  assert.equal(adjust({...up,triggers:[trigger("D")]}),"一般");
  const conflict={regularVerified:true,triggers:[trigger("B"),trigger("F")],conflictReason:"test"};
  assert.equal(adjust(conflict),"重要");
  assert.throws(()=>adjust({...up,regularVerified:false}),/复核/);
  assert.throws(()=>adjust({...up,triggers:[{...trigger("A"),gap:""}]}),/gap/);
  assert.throws(()=>adjust({...up,triggers:[{...trigger("A"),noDoubleCounting:false}]}),/重复计分/);
  assert.throws(()=>adjust({...up,reason:""}),/reason/);
  assert.throws(()=>adjust({...conflict,conflictReason:""}),/conflictReason/);
  console.log("四项调级约束、同向不叠加和双向冲突符合预期");
}
controls(rules);

const outputs={
  "source/catalog.json":{points,positions,relations,ratings},
  "index.json":index,
  "relations.json":{version,base,edges,trace,prerequisite,advancement,diffs},
  "ratings.json":{version,base,audit:grades.audit,verification,scopeNotes}
};
const hashes={};
for (const [name,data] of Object.entries(outputs)) {
  const path=name.startsWith("source/")?name:root+"/"+name;
  const body=JSON.stringify(data,null,2)+"\n";
  if (process.argv[2]==="--write") fs.writeFileSync(path,body);
  assert(read(path)===body,path+" 与本批次不一致");
  hashes[path]=sha(body);
  console.log(path,hashes[path]);
}
if (process.argv[2]!=="--write") equal(hashes,json(root+"/T17-交接清单.json").sha256);
