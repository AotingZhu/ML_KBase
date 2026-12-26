(() => {
  "use strict";

  const prerequisite = "REQ-058";
  const advancement = "REQ-059";
  // 两端顺序是原始角色。对等关系保留录入次序，不据此推导反向事实。
  const roles = new Map([
    [prerequisite, ["当前知识", "必要前置"]],
    [advancement, ["当前知识", "后续进阶"]],
    ["REQ-060", ["整体", "组成部分"]],
    ["REQ-061", ["并列项", "并列项"]],
    ["REQ-062", ["相似易混项", "相似易混项"]],
    ["REQ-063", ["对比替代项", "对比替代项"]],
    ["REQ-064", ["原理", "应用"]],
    ["REQ-065", ["上游", "下游"]],
    ["REQ-066", ["原方法", "演化方法"]]
  ]);
  const fields = ["fromId", "toId", "type", "basis", "reason"];

  function validate(identity, row, index) {
    const path = "relations[" + index + "]";
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      throw new TypeError(path + " 需要记录");
    }
    const record = {};
    for (const key of fields) {
      const value = row[key];
      if (!Object.hasOwn(row, key) || typeof value !== "string" || !value.trim() ||
          ((key === "basis" || key === "reason") && value.includes("[业务内容占位]"))) {
        throw new TypeError(path + "." + key + " 缺失或无效");
      }
      record[key] = value;
    }
    for (const key of Object.keys(row)) {
      if (!fields.includes(key)) throw new TypeError(path + "." + key + " 非法字段");
    }
    if (!roles.has(record.type)) throw new Error(path + " 无效类型 " + record.type);
    for (const key of ["fromId", "toId"]) {
      if (!identity.resolve(record[key])) throw new Error(path + "." + key + " 目标不存在 " + record[key]);
    }
    return record;
  }

  function describe(edge) {
    const sources = edge.sources.map(s => (s.derived ? "推导自" : "显式") + "relations[" + s.index + "]");
    return edge.fromId + " → " + edge.toId + " (" + edge.type + " " + sources.join(", ") + ")";
  }

  // 显式栈避免长链超出调用栈。只有指向当前栈的边才闭环，已完成的分支可汇聚。
  function checkCycles(edges, type) {
    const outgoing = new Map();
    for (const edge of edges) {
      if (edge.type !== type) continue;
      if (!outgoing.has(edge.fromId)) outgoing.set(edge.fromId, []);
      outgoing.get(edge.fromId).push(edge);
    }

    const done = new Set();
    const active = new Map();
    for (const start of outgoing.keys()) {
      if (done.has(start)) continue;
      const stack = [{ id: start, next: 0 }];
      active.set(start, 0);
      while (stack.length) {
        const frame = stack.at(-1);
        const edge = outgoing.get(frame.id)?.[frame.next++];
        if (!edge) {
          done.add(frame.id);
          active.delete(frame.id);
          stack.pop();
          continue;
        }
        const id = edge.toId;
        if (done.has(id)) continue;
        if (active.has(id)) {
          const cycle = stack.slice(active.get(id) + 1).map(item => item.incoming);
          cycle.push(edge);
          throw new Error(roles.get(type)[1] + "成环：" + cycle.map(describe).join("，"));
        }
        active.set(id, stack.length);
        stack.push({ id, incoming: edge, next: 0 });
      }
    }
  }

  function buildRelations(identity, rows) {
    if (typeof identity?.resolve !== "function" || !Array.isArray(rows)) {
      throw new TypeError("需要身份索引和关系数组");
    }
    const edges = new Map();
    function add(fromId, toId, type, source) {
      const key = JSON.stringify([fromId, toId, type]);
      if (!edges.has(key)) {
        const [fromRole, toRole] = roles.get(type);
        edges.set(key, { fromId, toId, type, fromRole, toRole, sources: [] });
      }
      edges.get(key).sources.push(Object.freeze(source));
    }

    for (const [index, row] of rows.entries()) {
      const { fromId, toId, type, basis, reason } = validate(identity, row, index);
      add(fromId, toId, type, { index, derived: false, basis, reason });
    }
    checkCycles(edges.values(), prerequisite);

    // 只反转已校验的必要前置。理由描述原事实，原记录行号在推导后保持不变。
    const explicit = [...edges.values()];
    for (const edge of explicit) {
      if (edge.type !== prerequisite) continue;
      for (const source of edge.sources) {
        add(edge.toId, edge.fromId, advancement, { ...source, derived: true });
      }
    }
    checkCycles(edges.values(), advancement);

    for (const edge of edges.values()) {
      if (edge.fromId === edge.toId) throw new Error("自环：" + describe(edge));
      Object.freeze(edge.sources);
      Object.freeze(edge);
    }
    return Object.freeze([...edges.values()]);
  }

  MLKB.data.register("relations", buildRelations);
})();
