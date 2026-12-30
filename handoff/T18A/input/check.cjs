'use strict';
// 交接材料的只读核对工具。只解析明确登记的点及其引用，不进入学习端。
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../..');
const dir = 'handoff/T18A/input/';
const read = file => {
  const p = path.resolve(root, file);
  assert(p.startsWith(root + path.sep) && fs.realpathSync(p) === p, '路径错误 ' + file);
  const s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  assert(s.trim(), '空材料 ' + file);
  return s;
};
const json = file => JSON.parse(read(file));
const index = json(dir + 'index.json');
const points = new Map(json('source/catalog.json').points.map(p => [p.id, p.name]));
const levels = new Map(json('handoff/T17/ratings.json').audit.map(r => [r.id, r.finalLevel]));
const groups = {'06-2':'ABC', '06-3.1':'D', '06-3.4':'E', '06-4':'FG', '06-5':'HI'};
let coverage;
vm.runInNewContext(read('runtime/assets/data/coverage.js'), {
  MLKB: {data: {register(name, fn) { if (name === 'coverage') coverage = fn; }}}
});

function inspect(id, printHashes) {
  assert(points.has(id) && /^[a-z0-9-]+$/.test(id), '未知知识点 ' + id);
  const base = 'source/points/' + id + '/';
  const input = dir + id + '/';
  const row = json(base + 'coverage.json');
  assert.equal(row.id, id);
  const level = levels.get(id);
  const c = coverage({audit:[{id}], finalLevel: () => level}, [row]).resolve(id);
  const issues = [...c.gaps, ...c.missingMaterials.map(k => '缺 ' + k)];
  const files = new Set(), hashes = {};
  const approved = index.points[id]?.approved ?? {};
  const notice = index.points[id]?.notice;
  if (notice) issues.push('待复核 ' + notice.issue);
  const {materials = {}, ...facts} = row;
  assert(Object.keys(materials).every(k => /^[A-I]$/.test(k)), '未知教学模块');

  function stage(key, paths) {
    const data = [...new Set(paths)].sort().map(file => {
      files.add(file);
      // 后续只追加 materials 时，既有覆盖依据的摘要保持不变。
      return [file, key === '06-1' ? JSON.stringify([level, facts]) : read(file)];
    });
    hashes[key] = createHash('sha256').update(JSON.stringify(data)).digest('hex');
    if (printHashes) return;
    const rec = approved[key];
    const inherited = key === '06-1' && !rec && index.legacy_coverage?.sha256?.[id];
    if (inherited) {
      assert.equal(hashes[key], inherited, '历史覆盖依据已变化，需重新核对 ' + id);
      return;
    }
    if (!rec) { issues.push(key + ' 未登记通过'); return; }
    assert.equal(rec.decision, '通过', key + ' 未通过');
    if (rec.archive) assert(paths.includes(rec.archive), key + ' 附件路径不符');
    assert(/^[a-f0-9]{40}$/.test(rec.reviewed_sha), key + ' 缺审核版本');
    assert(/^https:\/\/github\.com\/AotingZhu\/ML_KBase\/pull\/\d+#(?:issuecomment-|pullrequestreview-)\d+$/.test(rec.review),
      key + ' 缺审核原文链接');
    assert.equal(hashes[key], rec.sha256, key + ' 材料与登记版本不符');
  }

  stage('06-1', [base + 'coverage.json']);
  for (const [key, letters] of Object.entries(groups)) {
    const paths = [];
    for (const letter of letters) {
      const ref = materials[letter];
      if (!ref) continue;
      assert.equal(ref, 'modules/' + letter + '.json');
      const m = json(base + ref);
      assert.equal(m.id, letter);
      assert.equal(m.title, c.items[letter].name);
      assert(m.blocks.length && Array.isArray(m.derivation), '模块不完整 ' + ref);
      paths.push(base + ref);
      const blocks = [...m.blocks, ...m.derivation.flatMap(s => [...s.body, ...s.basis])];
      for (const b of blocks) {
        if (b.kind === 'text') continue;
        assert(['latex','code'].includes(b.kind) && /^[\w.-]+$/.test(b.file || ''), '原文引用错误');
        paths.push(base + b.kind + '/' + b.file);
      }
      if (m.graphic) {
        assert(/^[\w-]+\.svg$/.test(m.graphic), '图形引用错误');
        paths.push(base + 'resources/' + m.graphic);
      }
    }
    if (paths.length) {
      if (fs.existsSync(path.join(root, input + key + '.md'))) paths.push(input + key + '.md');
      stage(key, paths);
    }
  }
  function extra(key, needed) {
    const exists = file => fs.existsSync(path.join(root, file));
    if (needed.every(exists)) {
      if (key === '06-3.2') assert(json(needed[0]).parameters?.length, '空参数定义');
      stage(key, needed);
    } else {
      for (const file of needed) if (!exists(file)) issues.push('缺 ' + file);
    }
  }
  if (c.parameters) extra('06-3.2', [base + 'parameters.json', input + '06-3.2.md']);
  if (c.dynamic) extra('06-3.3', [input + '06-3.3.md']);
  if (!printHashes) for (const key of Object.keys(approved)) {
    assert(Object.hasOwn(hashes, key), key + ' 有登记但无对应材料或适用性已变化');
  }
  return {id, name:points.get(id), modules:Object.keys(materials).sort().join(''),
    candidate:c.ready && !issues.length, issues, files:[...files].sort(), hashes};
}

const args = process.argv.slice(2);
const mode = args[0]?.startsWith('--') ? args.shift() : 'status';
assert(['status','--hash','--files','--unlisted'].includes(mode), '未知命令');
const registered = Object.keys(index.points);
const rest = [...points.keys()].filter(id => !Object.hasOwn(index.points, id));
if (mode === '--unlisted') {
  assert(!args.length);
  console.log(rest.join('\n'));
} else {
  if (mode !== 'status') assert(args.length, '请显式指定知识点 ID');
  const ids = args.length ? args : registered;
  assert.equal(new Set(ids).size, ids.length, 'ID 重复');
  const rows = ids.map(id => {
    try { return inspect(id, mode === '--hash'); }
    catch (err) {
      if (mode === '--hash') throw err;
      process.exitCode = 1;
      return {id, name:points.get(id) || '', modules:'', candidate:false, issues:[err.message]};
    }
  });
  if (mode === '--hash') {
    console.log(JSON.stringify(Object.fromEntries(rows.map(r => [r.id, r.hashes])), null, 2));
  } else if (mode === '--files') {
    const blocked = rows.filter(r => !r.candidate);
    if (blocked.length) {
      for (const r of blocked) console.error(r.id, r.issues.join('，'));
      process.exitCode = 1;
    } else {
      console.log(JSON.stringify([...new Set(rows.flatMap(r => r.files))], null, 2));
    }
  } else {
    console.log('正式目录', points.size, '已登记', registered.length, '未登记', rest.length);
    for (const r of rows) console.log(r.id, r.name, r.modules, r.candidate ? '可送 T18A 核验' : r.issues.join('，'));
  }
}
