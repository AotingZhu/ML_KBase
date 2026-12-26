(() => {
  "use strict";

  // 01 §4.1，按原表顺序计算，分值与选档说明分别核对。
  const rubric = [
    ["基础性", 25, ["非前置知识", "辅助理解", "部分内容的基础", "多项内容的重要基础", "整体体系的必要基础"]],
    ["关联性", 20, ["基本独立", "少量关联", "模块内部多处关联", "跨模块广泛关联", "多模块的核心连接点"]],
    ["普适性", 20, ["仅适用特定场景", "适用少数场景", "适用一类方法", "适用多类方法", "跨领域普遍适用"]],
    ["实用性", 15, ["极少使用", "偶尔使用", "常规使用", "高频使用", "广泛且关键"]],
    ["理论价值", 15, ["补充性知识", "辅助理论", "解释局部原理", "解释多项核心原理", "构成底层理论基础"]],
    ["学习难度", 5, ["容易理解", "需要辅助解释", "理解困难但不阻碍后续学习", "构成局部关键障碍", "构成系统性学习障碍"]]
  ];
  const levels = ["一般", "重要", "核心"];
  const conditions = new Map([
    ["A", [1, "属于后续关键知识不可替代的前置条件"]],
    ["B", [1, "承担多个知识模块之间不可替代的连接作用"]],
    ["C", [1, "缺失该知识点将导致某条学习路径无法完成既定学习目标"]],
    ["D", [-1, "实际适用范围极窄，仅服务于特定特殊场景"]],
    ["E", [-1, "存在能够完全替代其学习价值的其他知识点"]],
    ["F", [-1, "仅具有拓展价值，不影响两条学习路径的主要学习目标"]]
  ]);

  function fields(row, keys, path) {
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      throw new TypeError(path + " 需要记录");
    }
    for (const key of keys) {
      if (!Object.hasOwn(row, key)) throw new Error(path + "." + key + " 缺失");
    }
    for (const key of Object.keys(row)) {
      if (!keys.includes(key)) throw new Error(path + "." + key + " 非法字段");
    }
  }

  function evidence(value, path) {
    if (typeof value !== "string" || !value.trim() || value.includes("[业务内容占位]")) {
      throw new Error(path + " 依据无效");
    }
    return value.trim();
  }

  function notes(row, keys, path) {
    fields(row, keys, path);
    const result = {};
    for (const key of keys) result[key] = evidence(row[key], path + "." + key);
    return Object.freeze(result);
  }

  function scoreFactors(input, path) {
    fields(input, rubric.map(([name]) => name), path);
    const factors = {};
    let weightedSum = 0;
    for (const [name, weight, bands] of rubric) {
      const where = path + "." + name;
      const row = input[name];
      const score = row?.score;
      if (!Number.isInteger(score) || score < 1 || score > 5) {
        throw new Error(where + ".score 必须为 1～5 整数");
      }
      const high = name === "学习难度" && score >= 4;
      const keys = ["score", "band", "basis"];
      if (high) keys.push("obstacle");
      fields(row, keys, where);
      const { band } = row;
      if (band !== bands[score - 1]) throw new Error(where + ".band 与分值不符");
      const basis = evidence(row.basis, where + ".basis");
      const item = { score, band, basis, weight };
      if (high) {
        item.obstacle = notes(row.obstacle, ["content", "scope", "cause"], where + ".obstacle");
      }
      factors[name] = Object.freeze(item);
      weightedSum += weight * score;
    }
    return { factors: Object.freeze(factors), weightedSum };
  }

  function adjust(input, initial, factors, path) {
    if (input === null) return { adjustment: null, finalLevel: levels[initial] };
    if (input?.regularVerified !== true || !Array.isArray(input.triggers) || !input.triggers.length) {
      throw new Error(path + " 需要常规评分复核和触发依据");
    }
    const regular = new Set(Object.values(factors).map(item => item.basis));
    const directions = new Set();
    const triggers = [];
    for (const [i, trigger] of input.triggers.entries()) {
      const where = path + ".triggers[" + i + "]";
      fields(trigger, ["code", "basis", "gap", "noDoubleCounting"], where);
      const { code, noDoubleCounting } = trigger;
      if (!conditions.has(code)) throw new Error(where + ".code 未规定的条件");
      const [direction, condition] = conditions.get(code);
      const basis = evidence(trigger.basis, where + ".basis");
      const gap = evidence(trigger.gap, where + ".gap");
      if (noDoubleCounting !== true || regular.has(gap)) {
        throw new Error(where + " 未排除常规评分重复计分");
      }
      directions.add(direction);
      triggers.push(Object.freeze({ code, condition, basis, gap, noDoubleCounting }));
    }

    // 先判双向冲突，再处理边界。无论命中多少次，只对初始等级做一次位移。
    const conflict = directions.size === 2;
    const key = conflict ? "conflictReason" : "reason";
    fields(input, ["regularVerified", "triggers", key], path);
    const adjustment = Object.freeze({
      regularVerified: true, triggers: Object.freeze(triggers),
      [key]: evidence(input[key], path + "." + key)
    });
    const delta = conflict ? 0 : directions.has(1) ? 1 : -1;
    return { adjustment, finalLevel: levels[initial + delta] ?? levels[initial] };
  }

  function buildRatings(identity, rows) {
    if (typeof identity?.resolve !== "function" || !Array.isArray(rows)) {
      throw new TypeError("需要身份索引和评分数组");
    }
    // T03 保证每个 ID 至少有一处主归属。位置只决定要合并的维度，不参与加权。
    const dimensions = new Map();
    function collect(positions) {
      for (const { targetId, dimension } of positions) {
        if (!dimensions.has(targetId)) dimensions.set(targetId, new Set());
        dimensions.get(targetId).add(dimension);
      }
    }
    collect(identity.flow);
    for (const branch of identity.modelBranches) collect(identity.model(branch));

    const records = new Map();
    for (const [i, row] of rows.entries()) {
      const path = "ratings[" + i + "]";
      fields(row, ["id", "dimensions", "factors", "adjustment"], path);
      const { id } = row;
      if (!identity.resolve(id)) throw new Error(path + ".id 目标不存在 " + id);
      if (records.has(id)) throw new Error(path + " 重复评分 " + id);
      const where = path + " " + id;
      const sources = notes(row.dimensions, [...dimensions.get(id)], where + ".dimensions");
      const { factors, weightedSum } = scoreFactors(row.factors, where + ".factors");
      const initial = weightedSum < 300 ? 0 : weightedSum < 400 ? 1 : 2;
      records.set(id, Object.freeze({
        id, dimensions: sources, factors, weightedSum, total: weightedSum / 100,
        initialLevel: levels[initial], ...adjust(row.adjustment, initial, factors, where + ".adjustment")
      }));
    }
    for (const id of dimensions.keys()) {
      if (!records.has(id)) throw new Error("缺少评分 " + id);
    }
    return Object.freeze({
      audit: Object.freeze([...records.values()]),
      resolve: id => records.get(id),
      finalLevel: id => records.get(id)?.finalLevel
    });
  }

  MLKB.data.register("ratings", buildRatings);
})();
