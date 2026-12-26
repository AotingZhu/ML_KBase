(() => {
  "use strict";

  function check(ok, message) {
    if (!ok) throw new Error(message);
  }

  function claim(ids, id, owner) {
    check(typeof id === "string" && id.trim() && id.isWellFormed() && !ids.has(id),
      owner + " 标识无效或重复 " + id);
    ids.add(id);
  }

  // 仅索引逻辑归属。正文、显示资源和阅读状态均不进入片段。
  function create(identity, details) {
    const pages = new Map();
    for (const { pointId, detailId, modules } of details) {
      const point = identity.resolve(pointId);
      check(point && point.detailId === detailId && !pages.has(pointId),
        "未知、错属或重复详情 " + pointId);
      const moduleIds = new Set();
      const steps = new Map();
      const anchors = new Map();
      pages.set(pointId, { point, moduleIds, steps, anchors });

      function addBlocks(blocks, moduleId, stepId) {
        for (const { anchor, kind, source, display } of blocks) {
          check(["text", "code", "latex"].includes(kind) &&
            typeof source === "string" && source.length > 0 &&
            (kind !== "latex" || (typeof display === "string" && display.trim())),
            pointId + " 原文或显示资源缺失 " + anchor);
          claim(anchorIds, anchor, pointId);
          anchors.set(anchor, { moduleId, stepId });
        }
      }

      const anchorIds = new Set();
      const stepIds = new Set();
      let previous = "";
      for (const { id, title, blocks, derivation } of modules) {
        check(/^[A-I]$/.test(id) && id > previous && typeof title === "string" && title.trim(),
          pointId + " 模块顺序或标题错误 " + id);
        claim(moduleIds, id, pointId);
        previous = id;
        addBlocks(blocks, id, "");
        for (const step of derivation) {
          check(id === "D" && step.body.length && step.basis.length, pointId + " 推导内容或依据缺失");
          claim(stepIds, step.id, pointId);
          steps.set(step.id, id);
          addBlocks(step.body, id, step.id);
          addBlocks(step.basis, id, step.id);
        }
      }
    }

    // 参数已由 T01 解码。省略父层时只从唯一子项补全，显式父层必须一致。
    function locate(parts) {
      if (!Array.isArray(parts) || parts.length < 2 || parts.length > 5 ||
          !Array.from(parts).every(p => typeof p === "string")) return;
      const [view, id, module = "", step = "", anchor = ""] = parts;
      const page = pages.get(id);
      if (view !== "detail" || !page) return;
      const owner = page.anchors.get(anchor);
      if (anchor && (!owner || (step && owner.stepId !== step))) return;
      const stepId = step || owner?.stepId || "";
      const parent = page.steps.get(stepId);
      if (stepId && !parent) return;
      const inferred = owner?.moduleId || parent;
      if (module && (!page.moduleIds.has(module) || (inferred && module !== inferred))) return;
      return { point: page.point, moduleId: module || inferred || "", stepId, anchor };
    }

    return Object.freeze({ locate, resolve: parts => !!locate(parts) });
  }

  MLKB.data.register("detail-protocol", create);
})();
