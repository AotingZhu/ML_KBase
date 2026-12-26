(() => {
  "use strict";

  // 01 §4.3。必备集合与按需条件分开，调级只由 T05 处理。
  const fixed = new Map([["核心", "ABCDEFGHI"], ["重要", "ABCDEFG"], ["一般", "ABC"]]);
  const standards = {
    A: ["直觉理解", "提供通俗解释与直观类比，可对应到所说明的概念"],
    B: ["原理理解", "交代核心思想及运行机制，能够说明关键环节如何产生结果"],
    C: ["数学基础", "说明所用公式、符号和变量的含义，可逐项对应正文"],
    D: ["数学推导", "给出从已知条件到结论的完整推导和各步骤依据，支持逐步查看"],
    E: ["可视化理解", "用图形解释抽象概念，需动态呈现时按 REQ-053～057 检查"],
    F: ["代码实现", "给出代码示例及逐步讲解，代码支持复制，无须在知识库内执行"],
    G: ["实际应用", "同时说明适用场景、使用方法及注意事项"],
    H: ["横向比较", "说明联系、区别、优缺点和选择依据"],
    I: ["深层思考", "分析设计动机、局限性及改进方向"]
  };
  const triggers = {
    D: ["省略推导将导致关键结论的来源难以理解", ["sourceUnclear"]],
    E: ["存在适合通过图形或动态变化辅助理解的抽象关系", ["visualRelation"]],
    F: ["存在可复现的操作过程，且代码有助于理解或验证原理", ["reproducible", "codeHelps"]],
    G: ["存在明确且具有独立讲解价值的应用场景", ["clearScenario", "independentValue"]],
    H: ["存在容易混淆、相近或具有替代关系的知识点", ["confusable", "similar", "alternative"]],
    I: ["存在值得深入分析的设计动机、局限性或改进方向", ["motivation", "limits", "improvement"]]
  };
  // 01 §5.2。manual 专指纯手动参数驱动，无独立时间进程且无关键步骤。
  const controls = new Map([
    ["continuous", [true, false]], ["steps", [true, true]],
    ["mixed", [true, true]], ["manual", [false, false]]
  ]);

  function record(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  // 仅筛掉占位及显式缺料声明。事实真伪和语义充分性由逐点审核确认。
  const placeholder = /\[业务内容占位\]|^(不适用|无|未知|待补充|待填写|暂无|缺失|未提供|N\/A)[\s\p{P}]*$/iu;
  const shortage = /(材料|资料|素材|内容)(缺失|不足|未提供|暂无|不全)|(?:缺少?|没有|暂无|未提供|无)(?:相关|所需|正式)?(?:材料|资料|素材|内容)|待补充/;
  function evidence(value) {
    return typeof value === "string" && value.trim() !== "" &&
      !placeholder.test(value.trim()) && !shortage.test(value);
  }

  function inspect(row, finalLevel) {
    const gaps = [];
    const missingMaterials = [];
    const items = {};
    const facts = {};

    function decision(input, keys, path) {
      const start = gaps.length;
      if (!record(input) || !evidence(input.basis)) gaps.push(path + ".basis 缺少具体依据");
      for (const key of keys) {
        if (typeof input?.[key] !== "boolean") gaps.push(path + "." + key + " 未知");
      }
      if (gaps.length !== start) return null;
      return Object.freeze(Object.fromEntries(["basis", ...keys].map(key => [key, input[key]])));
    }

    for (const [code, [name, depth]] of Object.entries(standards)) {
      const mandatory = fixed.get(finalLevel).includes(code);
      const [condition, keys] = mandatory ? [null, ["applicable"]] : triggers[code];
      const input = row.items?.[code];
      const review = decision(input, keys, code);
      const reference = row.materials?.[code];
      const material = evidence(reference) ? reference.trim() : null;
      let required = null;
      let status = "待核实";
      if (review) {
        const matches = key => review[key];
        required = !mandatory && (code === "H" || code === "I")
          ? keys.some(matches) : keys.every(matches);
        if (required) {
          status = "应提供";
          if (!material) missingMaterials.push(code);
        } else if (mandatory) {
          // 材料短缺不能证明客观不适用。原因与客观性复核均须明确。
          if (reference != null || input.objectiveVerified !== true) {
            gaps.push(code + " 需核实客观例外及原因，不能以缺材料代替");
            required = null;
          } else {
            status = "不适用";
          }
        } else {
          status = "可省略";
        }
      }
      if (reference != null && !material && !required) gaps.push(code + " 材料引用无效");
      items[code] = Object.freeze({
        name, depth, mandatory, condition, review, required, status, material,
        reason: status === "不适用" ? review.basis.trim() : null
      });
    }

    function fact(key) {
      const value = decision(row.facts?.[key], ["value"], "facts." + key);
      facts[key] = value;
      return value?.value ?? null;
    }

    // 主动提供的推导和图形也须遵守各自的阅读和展示规则。
    function included(item) {
      return item.required === null ? null : item.required || !!item.material;
    }
    const stepReading = included(items.D);
    const visualization = included(items.E);
    const dynamic = visualization ? fact("staticInsufficient") : visualization;
    const adjustable = fact("adjustable");
    const observable = fact("observable");
    let parameters = adjustable === null || observable === null ? null : adjustable && observable;
    if (parameters && finalLevel === "一般") parameters = fact("explanationInsufficient");

    const demo = row.demo;
    let demoControls = null;
    if (dynamic || demo != null) {
      if (!controls.has(demo?.type) || !evidence(demo?.basis)) {
        gaps.push("demo 需要演示类型及依据");
      } else {
        const [playPauseResume, jump] = controls.get(demo.type);
        demoControls = Object.freeze({ type: demo.type, basis: demo.basis, playPauseResume, jump });
      }
    }
    const parameterFeatures = parameters ? Object.freeze({
      independent: true, joint: fact("joint"), preciseInput: fact("numeric"),
      presets: fact("representative"), reset: true
    }) : null;

    return Object.freeze({
      id: row.id, finalLevel, items: Object.freeze(items), facts: Object.freeze(facts),
      stepReading, visualization, dynamic, parameters, parameterFeatures, demoControls,
      combinedRequirements: dynamic && parameters
        ? Object.freeze({ process: true, realtimeFeedback: true }) : null,
      gaps: Object.freeze(gaps), missingMaterials: Object.freeze(missingMaterials),
      ready: !gaps.length && !missingMaterials.length
    });
  }

  function buildCoverage(ratings, rows) {
    if (!Array.isArray(ratings?.audit) || typeof ratings.finalLevel !== "function" || !Array.isArray(rows)) {
      throw new TypeError("需要 T05 评分索引和逐点依据数组");
    }
    const records = new Map();
    for (const row of rows) {
      if (!record(row) || !record(row.items) ||
          (row.materials != null && !record(row.materials)) || Object.hasOwn(row, "finalLevel")) {
        throw new Error("需要逐项依据，禁止指定最终等级 " + row?.id);
      }
      const { id } = row;
      const level = ratings.finalLevel(id);
      if (!fixed.has(level)) throw new Error("未知标识或最终等级 " + id);
      if (records.has(id)) throw new Error("重复覆盖 " + id);
      records.set(id, inspect(row, level));
    }
    for (const { id } of ratings.audit) {
      if (!records.has(id)) throw new Error("缺少覆盖 " + id);
    }
    const audit = Object.freeze([...records.values()]);
    return Object.freeze({
      audit, ready: audit.every(point => point.ready),
      resolve: id => records.get(id)
    });
  }

  MLKB.data.register("coverage", buildCoverage);
})();
