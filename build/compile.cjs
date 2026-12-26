"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createHash } = require("node:crypto");
const { spawnSync } = require("node:child_process");
const { check, materialize, scan } = require("../source/common/content.cjs");
const verify = require("./verify.cjs");

const common = path.resolve(__dirname, "../source/common");
const runtime = path.resolve(__dirname, "../runtime");
const hash = data => createHash("sha256").update(data).digest("hex");
const json = JSON.stringify;
const literal = value => "JSON.parse(" + json(json(value)) + ")";
const valid = name => /^[a-z0-9_-]+(?:\.[a-z0-9_-]+)?$/.test(name) &&
  !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/.test(name);
function list(dir) {
  check(fs.lstatSync(dir).isDirectory(), "非独立目录 " + dir);
  return fs.readdirSync(dir).sort();
}
function read(file) {
  check(fs.lstatSync(file).isFile(), "需要普通文件 " + file);
  return new TextDecoder("utf8", { fatal: true, ignoreBOM: true }).decode(fs.readFileSync(file));
}
function inventory(dir, prefix = "") {
  return list(dir).flatMap(name => {
    check(valid(name) || /^[A-I]\.json$/.test(name), "非法文件名 " + dir + "/" + name);
    const file = path.join(dir, name);
    return fs.lstatSync(file).isDirectory() ? inventory(file, prefix + name + "/") : [prefix + name];
  });
}
function script(code, file) {
  check(!/\b(?:import|export|fetch|XMLHttpRequest|Worker|SharedWorker|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|eval|Function|require|innerHTML|outerHTML)\b|(?:https?|file):\/\/|\.\.\/|<object/.test(code),
    file + " 禁用的脚本依赖或资源");
  new vm.Script(code, { filename: file });
  return code;
}
function render(jobs) {
  if (!jobs.length) return [];
  const result = spawnSync("python3", [path.join(__dirname, "graphics.py")], {
    input: json(jobs), encoding: "utf8", maxBuffer: 128 * 1024 * 1024
  });
  if (result.error) throw result.error;
  check(result.status === 0, "graphics.py " + result.stderr.trim());
  const images = result.stdout.trim().split("\n").map(line => JSON.parse(line));
  check(images.length === jobs.length, "graphics.py 缺少图形");
  return jobs.map(({ id, key, math }, i) => ({ id, key, math, svg: images[i] }));
}
function csv(rows) {
  const keys = ["id", "dimensions", "factors", "total", "initialLevel", "finalLevel", "adjustment"];
  const quote = v => '"' + (typeof v === "string" ? v : json(v)).replaceAll('"', '""') + '"';
  return [keys.join(","), ...rows.map(row => keys.map(k => quote(row[k])).join(","))].join("\n") + "\n";
}

let stage = "依赖";
async function compile(source, output, replacement) {
  check(source && output && process.argv.length <= 5, "node build/compile.cjs SOURCE NEW_OUTPUT [REPLACEMENT_DIR]");
  source = path.resolve(source);
  output = path.resolve(output);
  check(!fs.existsSync(output), "输出目录已存在，拒绝沿用 " + output);
  const base = path.join(source, "points");
  const destination = fs.realpathSync(path.dirname(output));
  for (const root of [runtime, common, source, ...(replacement ? [replacement] : [])]) {
    const relative = path.relative(fs.realpathSync(root), destination);
    check(relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative),
      "输出禁止写入源码 " + root);
  }
  const inputs = {};
  const files = new Map();
  const stages = new Map(["identity", "relations", "details", "text", "features", "points"].map(s => [s, []]));
  function input(root, file, key) {
    const value = read(path.join(root, file));
    inputs[key + "/" + file] = hash(value);
    return value;
  }
  function put(name, content) {
    check(name.split("/").every(valid) && !files.has(name), "路径冲突 " + name);
    files.set(name, content);
  }
  function register(group, id, file, body) {
    stages.get(group).push({ id, src: file });
    put(file, body);
  }
  function data(group, id, expr, links = []) {
    register(group, id, "assets/data/" + id + ".js",
      'MLKB.data.register(' + json(id) + ', ' + expr + ', ' + json(links) + ');\n');
  }
  for (const file of ["compile.cjs", "graphics.py", "verify.cjs"]) input(__dirname, file, "build");
  input(common, "content.cjs", "source/common");
  stage = "依赖 catalog.json";
  const catalog = JSON.parse(input(source, "catalog.json", "source"));
  const { points, positions, relations, ratings, features = [] } = catalog;
  check([points, positions, relations, ratings, features].every(Array.isArray), "依赖清单格式错误");
  check(points.length, "catalog.json 空树");
  // 直接复用注册的工程函数，两次构建均从头执行。
  const rules = new Map();
  for (const [group, id] of [["identity", "identity"], ["relations", "relations"],
    ["relations", "ratings"], ["relations", "coverage"], ["details", "detail-protocol"]]) {
    const file = "assets/data/" + id + ".js";
    stage = "依赖 " + file;
    const body = script(input(runtime, file, "runtime"), file);
    vm.runInNewContext(body, { MLKB: { data: { register(key, fn) {
      check(key === id && !rules.has(id) && typeof fn === "function", file + " 注册错误");
      rules.set(id, fn);
    } } } });
    check(rules.has(id), file + " 缺注册");
    register(group, id, file, body);
  }
  stage = "归属 catalog.json";
  const identity = rules.get("identity")(points, positions);
  stage = "关系与无环 catalog.json";
  const edges = rules.get("relations")(identity, relations);
  stage = "评分 catalog.json";
  const grades = rules.get("ratings")(identity, ratings);
  data("identity", "catalog", literal({ points, positions }));
  data("identity", "locations", 'MLKB.data.get("identity")(MLKB.data.get("catalog").points, MLKB.data.get("catalog").positions)');
  data("relations", "edges", literal(edges));
  data("relations", "grades", literal(grades.audit));
  put("assets/audit/ratings.csv", csv(grades.audit));

  stage = "依赖 points";
  const replaced = replacement ? path.basename(path.resolve(replacement)) : null;
  check(!replaced || identity.resolve(replaced), "未知替换目录 " + replaced);
  const dirs = list(base).filter(name => name !== "README.md");
  for (const dir of dirs) check(identity.resolve(dir), "多余目录 " + dir);
  const sources = points.map(({ id }) => {
    stage = "依赖 " + id;
    check(typeof id === "string" && !/[\/\\\0]/.test(id) && ![".", ".."].includes(id) && dirs.includes(id),
      "知识点目录缺失或非法 " + id);
    const dir = replaced === id ? path.resolve(replacement) : path.join(base, id);
    const remaining = new Set(inventory(dir));
    const available = new Set(remaining);
    function local(file) {
      check(available.has(file), id + " 非本点文件或缺依赖 " + file);
      remaining.delete(file);
      return input(dir, file, "source/points/" + id);
    }
    const row = JSON.parse(local("coverage.json"));
    check(Object.keys(row.materials ?? {}).every(k => /^[A-I]$/.test(k)), id + " 非法讲解材料");
    check(row.id === id, "覆盖错属 " + row.id);
    return { local, remaining, row };
  });
  stage = "覆盖 coverage.json";
  const coverage = rules.get("coverage")(grades, sources.map(s => s.row));
  data("relations", "requirements", literal(coverage.audit));
  const jobs = [], registrations = [], parameters = [], details = [];
  for (const [i, point] of points.entries()) {
    const { id } = point;
    const { local, remaining } = sources[i];
    const row = coverage.resolve(id);
    stage = "覆盖与原文 " + id;
    details.push(materialize(point, row, local, jobs));
    stage = "能力注册 " + id;
    const declared = JSON.parse(local("registration.json"));
    const capabilities = [];
    if (row.parameters) {
      capabilities.push("compute");
      const defs = JSON.parse(local("parameters.json"));
      check(Array.isArray(defs.parameters) && defs.parameters.length &&
        defs.parameters.every(p => p.id && Object.hasOwn(p, "default")) &&
        (!row.parameterFeatures.presets || defs.presets?.length), "缺参数定义或预设");
      check(!Object.hasOwn(defs, "id") && new Set(defs.parameters.map(p => p.id)).size === defs.parameters.length,
        "参数归属错误或重复");
      parameters.push({ id, ...defs });
    }
    if (row.demoControls) capabilities.push("demo");
    check(declared.id === id && Array.isArray(declared.capabilities) &&
      json([...declared.capabilities].sort()) === json(capabilities), "能力缺失、重复或错属 " + json(declared));
    if (capabilities.length) {
      const methods = capabilities.map(key => {
        const impl = local(key + ".js").trim();
        check(!/\b(?:MLKB|window|document|globalThis|navigator|location|self|parent|frames)\b/.test(impl),
          key + " 逐点计算或图形状态不得访问外壳");
        return "  " + key + ": " + script("(" + impl + "\n)", id + "/" + key);
      });
      register("points", id, "assets/points/p-" + hash(id) + ".js",
        '"use strict";\nMLKB.points.register(' + json(id) + ', Object.freeze({\n' + methods.join(",\n") + '\n}));\n');
      registrations.push({ id, capabilities });
    }
    check(!remaining.size, "存在未核对文件 " + [...remaining]);
  }
  stage = "锚点与首链 detail-protocol.js";
  const protocol = rules.get("detail-protocol")(identity, details);
  const { records, anchors, links } = scan(identity, details, protocol);
  stage = "图形与公式 graphics.py";
  const graphics = render(jobs);
  register("details", "inline", "assets/data/inline.js", input(common, "inline.js", "source/common"));
  data("details", "details", literal(details));
  data("details", "parameters", literal(parameters));
  data("details", "graphics", literal(graphics));
  data("details", "targets", 'MLKB.data.get("detail-protocol")(MLKB.data.get("locations"), MLKB.data.get("details"))');
  data("text", "records", literal(records));
  data("text", "anchors", literal(anchors), anchors.map(a => a.hash));
  data("text", "links", literal(links), links.map(l => l.hash));

  stage = "公共资源";
  for (const { id, src } of features) {
    check(/^assets\/js\/[a-z0-9_-]+\.js$/.test(src) && valid(path.basename(src)), "非法依赖 " + src);
    register("features", id, src, script(input(runtime, src, "runtime"), src));
  }
  // T01 的入口和引导是已审核的固定输入，清单只在输出中生成。
  for (const [file, digest] of [
    ["index.html", "44dadbd1db286db6274a3b13b1c9e4e2b30c8d7db3888c248a9a94f793a3e23f"],
    ["assets/js/boot.js", "11f369bbd054d68cb1a900f19903c72cd373493d2226fae800eb7eb3527fe584"]
  ]) {
    const body = input(runtime, file, "runtime");
    check(hash(body) === digest, file + " 与已审核外壳版本不符");
    put(file, body);
  }
  const css = input(runtime, "assets/css/entry.css", "runtime");
  check(!/url|@|\\|image-set|https?:/i.test(css), "assets/css/entry.css 禁止嵌套外部资源");
  put("assets/css/entry.css", css);
  put("assets/js/manifest.js", input(common, "manifest.js", "source/common").replace("/* groups */", () => json([...stages])));

  stage = "离线加载、注册及嵌套资源";
  const tmp = fs.mkdtempSync(output + ".stage-");
  try {
    const root = path.join(tmp, "package");
    const resources = {};
    for (const [file, body] of files) {
      const name = path.join(root, file);
      fs.mkdirSync(path.dirname(name), { recursive: true });
      fs.writeFileSync(name, body);
      resources[file] = hash(body);
    }
    const offline = await verify(root, [...files.keys()], registrations);
    const audit = { scope: "T07B 构建校验，未经整包签收", replaced, affected: points.map(p => p.id), inputs, resources, stages: [...stages],
      checks: { edges: edges.length, levels: grades.audit.length, coverage: coverage.ready,
        records: records.length, anchors: anchors.length, links: links.length, ...offline } };
    fs.writeFileSync(path.join(tmp, "audit.json"), json(audit, null, 2) + "\n");
    fs.renameSync(tmp, output);
    console.log(json(audit.checks));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
compile(...process.argv.slice(2)).catch(error => {
  console.error("拒收 [" + stage + "] " + error.message);
  process.exitCode = 1;
});
