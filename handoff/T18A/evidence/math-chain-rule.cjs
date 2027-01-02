'use strict';
// 仓库根目录执行。只核对单点原件及设计数据，不装配页面、不注册能力。
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { materialize, scan } = require('../../../source/common/content.cjs');
const id = 'math-chain-rule';
const base = 'source/points/' + id + '/';
const input = 'handoff/T18A/input/' + id + '/';
const log = console.log;
function read(file) {
  assert.equal(fs.realpathSync(file), path.resolve(file));
  const raw = fs.readFileSync(file);
  const text = new TextDecoder('utf-8', { fatal: true }).decode(raw);
  assert(Buffer.from(text).equals(raw) && text.trim(), file);
  return text;
}
const json = file => JSON.parse(read(file));
const catalog = json('source/catalog.json');
const points = new Map(catalog.points.map(p => [p.id, p]));
assert.equal(points.size, catalog.points.length);
const identity = { resolve: key => points.get(key) };
const rating = json('handoff/T17/ratings.json').audit.find(r => r.id === id);
assert.equal(rating.finalLevel, '一般');
const data = {};
for (const name of ['coverage', 'detail-protocol']) {
  vm.runInNewContext(read('runtime/assets/data/' + name + '.js'), {
    MLKB: { data: { register(key, fn) { assert.equal(key, name); data[key] = fn; } } }
  });
}
const row = json(base + 'coverage.json');
const review = (r, level = rating.finalLevel) =>
  data.coverage({ audit: [rating], finalLevel: key => key === id ? level : undefined }, [r]).resolve(id);
const actual = review(row);
assert(actual.ready && actual.dynamic && !actual.parameters && actual.stepReading);
assert(actual.demoControls.playPauseResume && actual.demoControls.jump);
assert.equal(actual.demoControls.type, 'steps');
assert(Object.values(actual.items).every(item => item.required && item.status === '应提供'));
log('# math-chain-rule 单点隔离核对\n');
log(process.version, 'T06', actual.finalLevel, 'ready', actual.ready, 'gaps', actual.gaps.length,
  'missingMaterials', actual.missingMaterials.length, 'parameters', actual.parameters,
  'dynamic', actual.dynamic, actual.demoControls.type, 'stepReading', actual.stepReading);
// 下列副本只测规则，不作正式输入。
for (const [level, fixed] of [['核心','ABCDEFGHI'], ['重要','ABCDEFG'], ['一般','ABC']]) {
  const probe = structuredClone(row);
  for (const k of fixed) probe.items[k].applicable = true;
  const items = review(probe, level).items;
  assert.equal(Object.keys(items).filter(k => items[k].mandatory).join(''), fixed);
}
for (const k of 'DEFGHI') {
  const keys = Object.keys(row.items[k]).filter(x => x !== 'basis');
  for (let mask = 0; mask < 2 ** keys.length; mask++) {
    const probe = structuredClone(row);
    keys.forEach((key, i) => { probe.items[k][key] = Boolean(mask & (1 << i)); });
    assert.equal(review(probe).items[k].required, 'HI'.includes(k) ? mask !== 0 : mask === 2 ** keys.length - 1);
  }
}
const missing = structuredClone(row);
delete missing.materials.F;
assert(!review(missing).ready && review(missing).missingMaterials.includes('F'));
const exception = structuredClone(missing);
exception.items.C.applicable = false;
delete exception.materials.C;
assert(review(exception).gaps.some(g => g.startsWith('C ')));
log('\n隔离对照通过。27 格、D～I 布尔组合、缺 F 引用、无核实的 C 例外。');
const originals = new Map();
function local(file) {
  assert(/^(modules|latex|code|resources)\/[a-zA-Z0-9_-]+\.[a-z]+$/.test(file));
  const source = read(base + file);
  originals.set(file, source);
  return source;
}
const jobs = [];
const point = points.get(id);
const page = materialize(point, actual, local, jobs);
assert.throws(() => materialize(point, actual, file => file === 'latex/scalar-chain.tex' ? '' : local(file), []),
  /缺原文 c-scalar/);
const protocol = data['detail-protocol'](identity, [page]);
// 他点只验证二段共享详情的正式身份，不虚构其任何模块或锚点。
function resolve(parts) {
  if (parts[1] === id) return protocol.resolve(parts);
  const p = identity.resolve(parts[1]);
  return parts.length === 2 && parts[0] === 'detail' && !!p?.detailId && !!p.name && !!p.detailTitle && !!p.summary;
}
const { records, links, anchors } = scan(identity, [page], { resolve });
const text = records.filter(r => r.field === 'text');
const index = new Map(records.filter(r => r.anchor).map(r => [r.anchor, r]));
assert.equal(index.size, records.length - 11);
assert.equal(page.modules.map(m => m.id).join(''), 'ABCDEFGHI');
assert.equal(page.modules[3].derivation.length, 11);
assert(!protocol.resolve(['detail',id,'D','','c-scalar']));
assert(!protocol.resolve(['detail',id,'D','derive-inner','d-scalar-limit']));
for (const [i, r] of records.entries()) {
  const root = ['name','detailTitle'].includes(r.field) ? point : page;
  const source = r.spans.map(s => s.path.reduce((o,k) => o[k], root)
    .slice(s.offset, s.offset + s.end - s.start)).join('');
  assert.equal(source, r.source);
  const loc = protocol.locate(anchors[i].hash.slice(1).split('/').map(decodeURIComponent));
  for (const k of ['moduleId','stepId','anchor']) assert.equal(loc[k], r[k]);
}
assert.equal(jobs.length, 17);
assert.equal(new Set(jobs.map(j => j.key)).size, 17);
for (const job of jobs) assert(job.math && job.source === originals.get('latex/' + job.key + '.tex'));
assert.equal(records.find(r => r.field === 'code').source, originals.get('code/chain_rule_demo.py'));
assert.deepEqual([...originals.keys(), 'coverage.json'].sort(),
  fs.readdirSync(base, { recursive: true }).filter(f => fs.statSync(base + f).isFile()).sort());
log('\n实际读取', originals.size + 1, '份点内文件。全文字段', records.length, '正文', text.length,
  '内容锚点', index.size, '公式', jobs.length, '代码 1。路径、编码、定位与原文回查通过，错属及空原文被拒。');
log('\n## 逐条截取及目标\n');
log('|来源锚点|区间|上下文（括号内为命中）|类型|逻辑目标|');
log('|---|---|---|---|---|');
const mentions = new Map();
const counts = {};
for (const {anchor, start, end, type, hash} of links) {
  const r = index.get(anchor);
  const parts = hash.slice(1).split('/').map(decodeURIComponent);
  const s = r.source;
  const context = s.slice(Math.max(0,start-5),start) + '【' + s.slice(start,end) + '】' + s.slice(end,end+5);
  if (type === 'mention') mentions.set(parts[1], [anchor, start, end]);
  if (parts[1] === id) assert.equal(index.get(parts[4]).field, 'latex');
  counts[type] = (counts[type] || 0) + 1;
  log([ '', anchor, '['+start+','+end+')', context.replaceAll('|','&#124;'), type, hash, '' ].join('|'));
}
const marked = text.flatMap(r => r.spans[0].path.slice(0,-1).reduce((o,k) => o[k],page).marks || []);
assert.equal(marked.length, links.length);
assert.deepEqual(counts, { mention: 12, formula: 25, theorem: 2 });
log('\n首提 12，公式引用 25，定理引用 2。\n');
log('## 目录反查\n');
log('正式名按字面逐段查找。下列命中数含嵌套词与重复，是否独立提及另见证据索引。\n');
for (const p of points.values()) {
  const hits = text.flatMap(r => {
    const matches = [];
    for (let i = r.source.indexOf(p.name); i >= 0; i = r.source.indexOf(p.name,i+1)) matches.push(r.anchor+'@'+i);
    return matches;
  });
  if (hits.length) log('-', p.name, hits.length, hits[0]);
}
log('\n|ID|详情|正式名|标题|简释|');
log('|---|---|---|---|---|');
for (const key of mentions.keys()) {
  const p = points.get(key);
  log(['',key,p.detailId,p.name,p.detailTitle,p.summary,''].join('|'));
}

// 仅反查正文。排除已辨明的嵌套词，补查本点实际采用的称呼。
const terms = { 'opt-regularization':'正则项', 'opt-l2-regularization':'L2 正则',
  'math-norm':'欧氏范数', 'stat-cross-entropy':'二元交叉熵' };
for (const p of points.values()) {
  if (p.id === id) continue;
  let first;
  const term = terms[p.id] || p.name;
  for (const r of text) {
    let body = r.source;
    if (p.name === '梯度') body = body.replace(/梯度提升|梯度下降/g, '    ');
    if (p.name === '熵') body = body.replace(/交叉熵/g, '   ');
    const i = body.indexOf(term);
    if (i >= 0) { first = [r.anchor, i, i + term.length]; break; }
  }
  assert.deepEqual(mentions.get(p.id), first, term);
}

// 直接解析 06-3.3 的两张表，空项用 null。这里只比对静态设计值。
const design = read(input + '06-3.3.md');
const cells = line => line.split('|').slice(1,-1).map(x => x.trim());
const states = design.split('#### 5.2')[1].split('#### 5.3')[0].split('\n')
  .filter(l => /^\| [0-7] \|/.test(l)).map(l => cells(l).map(v => v === '—' ? null : parseInt(v,10)));
const intervals = design.split('#### 5.4')[1].split('#### 5.5')[0].split('\n')
  .filter(l => l.startsWith('| [')).map(cells);
const y = x => (2*x+1)**2 + (2*x+1);
const x = 1, u = 2*x+1, a = u**2, b = u, upper = 2*u, lower = 1;
const sum = upper + lower, total = sum * 2;
assert.deepEqual([states.length,intervals.length], [8,8]);
const visibleFrom = [0,1,2,2,3,5,6,5,7];
for (let i=0; i<8; i++) {
  const values = [x,u,a,b,y(x),upper,lower,i===5 ? upper : sum,total];
  assert.deepEqual(states[i], [i,...values.map((v,k) => i < visibleFrom[k] ? null : v)]);
  assert.deepEqual(intervals[i], ['['+2000*i+', '+2000*(i+1)+(i===7?']':')'), String(i)]);
}
log('\n## 附件复算（设计表，未运行演示）\n');
log('8 行状态与 8 个时间区间一致。按表取值，空项代表未计算或未显示。\n');
log('|毫秒|步骤|x|u|a|b|y|上路|下路|累计|总导数|');
log('|---|---|---|---|---|---|---|---|---|---|---|');
for (const ms of [0,2000,4000,6000,8000,10000,11500,11500+499,11500+499+1,14000,16000]) {
  const hit = intervals.filter(([s]) => {
    const [start,end] = s.slice(1,-1).split(', ').map(Number);
    return ms >= start && (ms < end || (s.endsWith(']') && ms === end));
  });
  assert.equal(hit.length,1);
  log(['',ms,...states[+hit[0][1]].map(n => n ?? '—'),''].join('|'));
}
log('');
for (const [from,to] of [[0,6],[7,5],[7,2],[7,0]]) {
  const labels = ['步','x','u','a','b','y','上路','下路','累计','总导数'];
  const diff = labels.flatMap((name,j) => states[from][j] === states[to][j] ? [] :
    [name+' '+(states[from][j] ?? '—')+'→'+(states[to][j] ?? '—')]);
  log('-',diff.join('，'));
}
const h = 0.125;
const diff = (y(x+h) - y(x-h)) / (2*h);
assert.deepEqual([upper*2+lower*2,8*x+6,diff,total],[14,14,14,14]);
log('\n06-3.3，h = '+h+'，两值 '+y(x+h)+'、'+y(x-h)+'，差商 '+diff+'。');
assert.deepEqual([301**2+301*100-120000,302**2+302*100-120000], [701,1404]);
assert.equal(2**20,1048576);
assert.equal(0.5**10 * 2**10,1);
assert.equal(2**1100,Infinity);
assert.equal(0.5**1100,0);
log('\nH 的两次增量（万分之一为单位）为 701、1404。I 的 20 段积与 1100 段浮点边界核对通过。');
// G 单样本核对。w=0, b=0，令特征分别取 2 和 0。
for (const label of [0,1]) {
  for (const feature of [2,0]) {
    const loss = w => Math.log1p(Math.exp(w*feature)) - label*w*feature;
    const derivative = (loss(1e-5)-loss(-1e-5))/2e-5;
    assert(Math.abs(derivative - (0.5-label)*feature) < 1e-9);
    log('\nG 受控复算，标签 '+label+'，特征 '+feature+'，损失差商 '+derivative+'。');
  }
}
const f = read(input + '06-4.md');
const py = args => execFileSync('python3', ['-I','-B', ...args], { encoding:'utf8' }).trimEnd();
const output = py([base+'code/chain_rule_demo.py']);
for (const value of ['14.000000000181','1.805e-10','验证通过']) assert(f.includes(value) && output.includes(value));
log('\n06-4，h = 1e-5，'+py(['--version'])+'\n\n```text\n'+output+'\n```');
