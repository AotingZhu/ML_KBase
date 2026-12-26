(() => {
  "use strict";

  const pointFields = ["id", "name", "detailTitle", "summary", "detailId"];
  const positionFields = ["dimension", "branch", "order", "role", "targetId"];
  const empty = Object.freeze([]);

  // 只接收身份和位置字段，防止位置携带另一套详情或等级。
  function record(input, fields, path) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new TypeError(path + " 需要记录");
    }
    const result = {};
    for (const key of fields) {
      const value = input[key];
      const valid = key === "order" ? Number.isFinite(value)
        : typeof value === "string" && value.trim().length > 0;
      if (!Object.hasOwn(input, key) || !valid) {
        throw new TypeError(path + "." + key + " 缺失或无效");
      }
      // 目标片段按 UTF-8 编码，拒收无法编码的孤立代理项。
      if (key === "id" && !value.isWellFormed()) {
        throw new TypeError(path + ".id 无法编码");
      }
      result[key] = value;
    }
    for (const key of Object.keys(input)) {
      if (!fields.includes(key)) throw new TypeError(path + "." + key + " 非法字段");
    }
    return Object.freeze(result);
  }

  function ordered(rows) {
    return Object.freeze(rows.sort((a, b) => a.order - b.order));
  }

  function buildIdentity(points, positions) {
    if (!Array.isArray(points) || !Array.isArray(positions)) {
      throw new TypeError("points 和 positions 必须为数组");
    }
    const entries = new Map();
    const details = new Map();
    const flow = [];
    const models = new Map();

    for (const [i, input] of points.entries()) {
      const path = "points[" + i + "]";
      const point = record(input, pointFields, path);
      const { id, detailId } = point;
      if (entries.has(id)) {
        throw new Error(path + " 重复 ID " + id + "，首次位于 " + entries.get(id).path);
      }
      if (details.has(detailId)) {
        throw new Error(path + " 重复详情 " + detailId + "，首次位于 " + details.get(detailId));
      }
      entries.set(id, { point, path, primary: new Map(), locations: [] });
      details.set(detailId, path);
    }

    for (const [i, input] of positions.entries()) {
      const path = "positions[" + i + "]";
      const position = record(input, positionFields, path);
      const { dimension, branch, role, targetId } = position;
      const entry = entries.get(targetId);
      const where = path + " " + dimension + "/" + branch + " → " + targetId;
      if (!entry) throw new Error(where + " 目标不存在");
      if (dimension !== "flow" && dimension !== "model") {
        throw new Error(where + " 维度无效");
      }
      if (role === "primary") {
        if (entry.primary.has(dimension)) {
          throw new Error(where + " 同维多主，首次位于 " + entry.primary.get(dimension));
        }
        entry.primary.set(dimension, where);
      } else if (role !== "reference") {
        throw new Error(where + " 归属类型无效");
      }

      // 正反索引共享位置对象。引用不覆盖同一分支中的其他出现位置。
      entry.locations.push(position);
      if (dimension === "flow") {
        flow.push(position);
      } else {
        if (!models.has(branch)) models.set(branch, []);
        models.get(branch).push(position);
      }
    }

    for (const { point, path, primary, locations } of entries.values()) {
      if (!primary.size) throw new Error(path + " " + point.id + " 无主要归属");
      Object.freeze(locations);
    }
    for (const rows of models.values()) ordered(rows);

    // Map 仅在闭包内使用，调用方不能绕过校验写入索引。
    return Object.freeze({
      flow: ordered(flow),
      modelBranches: Object.freeze([...models.keys()]),
      model: branch => models.get(branch) ?? empty,
      resolve: id => entries.get(id)?.point,
      locations: id => entries.get(id)?.locations ?? empty
    });
  }

  MLKB.data.register("identity", buildIdentity);
})();
