"use strict";

function check(ok, message) {
  if (!ok) throw Error(message);
}

// 一条连续原文只存一次。行内样式/链接边界切分映射，不切断检索。
function scan(identity, details, protocol) {
  const records = [], links = [], anchors = [];
  for (const detail of details) {
    const { pointId, modules } = detail;
    const point = identity.resolve(pointId);
    const seen = new Set();
    function target(parts) {
      check(protocol.resolve(parts), pointId + " 未知或错属目标 " + JSON.stringify(parts));
      return "#" + parts.map(encodeURIComponent).join("/");
    }
    function record(field, source, path, moduleId = "", stepId = "", anchor = "", marks = []) {
      const location = { pointId, moduleId, stepId, anchor };
      const parts = ["detail", pointId, moduleId, stepId, anchor];
      while (!parts.at(-1)) parts.pop();
      anchors.push({ ...location, field, hash: target(parts) });
      const where = pointId + "/" + anchor;
      const boundaries = new Set([0, source.length]);
      let previous = 0;
      check(Array.isArray(marks), where + " 标注须为数组");
      for (const mark of marks) {
        const { start, end, type } = mark;
        check(field === "text" && Number.isInteger(start) && Number.isInteger(end) &&
          previous <= start && start < end && end <= source.length &&
          source.slice(start, end).isWellFormed(), where + " 标注区间错误");
        previous = start;
        boundaries.add(start);
        boundaries.add(end);
        if (type === "style") {
          check(!Object.hasOwn(mark, "target"), where + " 样式不能指定目标");
          continue;
        }
        const hash = target(mark.target);
        if (type === "mention") {
          const id = mark.target[1];
          check(id !== pointId && mark.target.length === 2, where + " 提及须指向其他共享详情");
          if (seen.has(id)) continue;
          seen.add(id);
        } else {
          check(moduleId === "D" && ["formula", "theorem"].includes(type),
            where + " 无效推导引用 " + type);
        }
        links.push({ ...location, type, start, end, hash });
      }
      const cuts = [...boundaries].sort((a, b) => a - b);
      const spans = cuts.slice(1).map((end, i) => ({ start: cuts[i], end, path, offset: cuts[i] }));
      // T07A 的 source 是拆分前连续字段。按源位置重组，不按链接或样式生成多条记录。
      const text = spans.map(({ start, end }) => source.slice(start, end)).join("");
      records.push({ ...location, field, source: text, spans });
    }
    for (const field of ["name", "detailTitle"]) record(field, point[field], [field]);
    for (const [i, module] of modules.entries()) {
      const base = ["modules", i];
      record("moduleTitle", module.title, [...base, "title"], module.id);
      function read(blocks, path, stepId) {
        for (const [j, block] of blocks.entries()) {
          record(block.kind, block.source, [...path, j, "source"], module.id, stepId,
            block.anchor, block.marks);
        }
      }
      read(module.blocks, [...base, "blocks"], "");
      for (const [j, step] of module.derivation.entries()) {
        for (const key of ["body", "basis"]) {
          read(step[key], [...base, "derivation", j, key], step.id);
        }
      }
    }
  }
  return { records, links, anchors };
}

function materialize(point, row, read, jobs) {
  const { id, detailId } = point;
  check(row.ready, id + " 覆盖缺口 " + [...row.gaps, ...row.missingMaterials]);
  const modules = [];
  const graphics = new Set();
  function graphic(key, source, math) {
    check(typeof key === "string" && key.trim() && !graphics.has(key), id + " 图形键错误 " + key);
    graphics.add(key);
    jobs.push({ owner: id + "/" + key, id, key, source, math });
  }
  for (const [code, item] of Object.entries(row.items)) {
    const file = "modules/" + code + ".json";
    if (item.reason) {
      modules.push({ id: code, title: item.name, derivation: [],
        blocks: [{ kind: "text", anchor: "exception-" + code, source: "不适用：" + item.reason }] });
      continue;
    }
    if (!item.material) continue;
    check(item.material === file, id + " 材料引用错属 " + item.material);
    const module = JSON.parse(read(file));
    check(Object.keys(module).every(k => ["id", "title", "blocks", "derivation", "graphic"].includes(k)),
      id + " 非法模块字段 " + code);
    check(module.id === code && Array.isArray(module.blocks) && Array.isArray(module.derivation),
      id + " 模块结构错误 " + code);
    if (code === "D") check(module.derivation.length, id + " 缺推导步骤");
    const blocks = [...module.blocks];
    for (const step of module.derivation) {
      check(Array.isArray(step.body) && Array.isArray(step.basis), id + " 推导结构错误");
      blocks.push(...step.body, ...step.basis);
    }
    check(blocks.length, id + " 空模块 " + code);
    for (const block of blocks) {
      const keys = block.kind === "text" ? ["source", "marks"] : block.kind === "latex" ? ["file", "display"] : ["file"];
      check(Object.keys(block).every(k => ["kind", "anchor", ...keys].includes(k)), id + " 非法片段字段 " + block.anchor);
      if (block.kind !== "text") {
        check(["code", "latex"].includes(block.kind) && !Object.hasOwn(block, "source"),
          id + " 非法原文 " + block.anchor);
        block.source = read(block.kind + "/" + block.file);
        delete block.file;
        if (block.kind === "latex") graphic(block.display, block.source, true);
      }
      check(typeof block.source === "string" && block.source.trim() && block.source.isWellFormed(),
        id + " 缺原文 " + block.anchor);
    }
    if (code === "F") check(blocks.some(b => b.kind === "code"), id + " F 缺代码");
    if (module.graphic) {
      check(/^[a-z0-9_-]+\.svg$/.test(module.graphic), id + " 局部图形路径错误 " + module.graphic);
      graphic(module.graphic, read("resources/" + module.graphic), false);
    }
    if (code === "E") check(module.graphic || row.demoControls, id + " E 缺图形");
    modules.push(module);
  }
  return { pointId: id, detailId, modules };
}

module.exports = { check, materialize, scan };
