(() => {
  "use strict";
  const { data, features } = MLKB;
  const locations = data.get("locations");
  const navigation = features.get("navigation");
  const levels = ["核心", "重要", "一般"];
  const types = [
    { type: "REQ-058", group: "A", title: "前置基础知识", label: "前置依赖", directed: true },
    { type: "REQ-059", group: "B", title: "后续进阶知识", label: "后续进阶", directed: true },
    { type: "REQ-060", group: "C", title: "包含与从属知识", label: "包含与从属" },
    { type: "REQ-061", group: "D", title: "同类别并列知识", label: "并列" },
    { type: "REQ-062", group: "E", title: "相似及易混淆知识", label: "相似与易混淆" },
    { type: "REQ-063", group: "F", title: "对比及替代知识", label: "对比与替代" },
    { type: "REQ-064", group: "G", title: "相关原理与实际应用", label: "原理与应用" },
    { type: "REQ-065", group: "H", title: "学习流程中的前后环节", label: "流程先后" },
    { type: "REQ-066", group: "I", title: "改进与演化知识", label: "改进与演化" }
  ];

  function list(pointId) {
    const matches = new Map(types.map(spec => [spec.type, []]));
    for (const edge of data.get("edges")) {
      if (edge.fromId === edge.toId) continue;
      if (edge.fromId === pointId || edge.toId === pointId) matches.get(edge.type).push(edge);
    }

    // 按类型优先级遍历，首次命中决定位置。后续关系只补充该目标的标签和事实。
    const grades = new Map(data.get("grades").map(row => [row.id, row.finalLevel]));
    const targets = new Map();
    const groups = [];
    for (const { type, group, title, label, directed } of types) {
      const items = [];
      for (const edge of matches.get(type)) {
        const forward = edge.fromId === pointId;
        // 必要前置的反向进阶已经由 T04 生成。
        if (directed && !forward) continue;
        const id = forward ? edge.toId : edge.fromId;
        if (!targets.has(id)) {
          const finalLevel = grades.get(id);
          if (!levels.includes(finalLevel)) throw new Error("推荐目标等级错误 " + id);
          const item = { id, finalLevel, labels: [], facts: [] };
          targets.set(id, item);
          items.push(item);
        }
        const item = targets.get(id);
        if (!item.labels.includes(label)) item.labels.push(label);
        item.facts.push({
          currentRole: forward ? edge.fromRole : edge.toRole,
          targetRole: forward ? edge.toRole : edge.fromRole,
          edge
        });
      }
      if (items.length) {
        items.sort((a, b) => levels.indexOf(a.finalLevel) - levels.indexOf(b.finalLevel));
        groups.push({ group, title, items });
      }
    }
    return groups;
  }

  function add(parent, tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  function render(article) {
    const groups = list(article.dataset.pointId);
    if (!groups.length) return;
    const section = document.createElement("section");
    section.className = "mlkb-recommendations";
    add(section, "h3", "关联推荐");
    for (const { group, title, items } of groups) {
      add(section, "h4", group + " · " + title);
      const ul = add(section, "ul");
      for (const { id, finalLevel, labels, facts } of items) {
        const li = add(ul, "li");
        navigation.link(add(li, "a", locations.resolve(id).name), ["detail", id]);
        add(li, "strong", finalLevel);
        for (const label of labels) add(li, "span", label);
        const reasons = new Set();
        for (const { currentRole, targetRole, edge } of facts) {
          const roles = currentRole === targetRole || currentRole === "当前知识" ? "" :
            "本点为" + currentRole + "，推荐项为" + targetRole + "。";
          for (const { reason } of edge.sources) reasons.add(roles + reason);
        }
        for (const reason of reasons) add(li, "p", reason);
      }
    }
    article.append(section);
  }

  // T09 切换详情时 T08 替换整篇文章，页内展开和定位无需重新生成推荐。
  function mount(host) {
    const selector = ".mlkb-detail[data-point-id]";
    const initial = host.querySelector(selector);
    if (initial) render(initial);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.matches?.(selector) && host.contains(node)) render(node);
        }
      }
    });
    observer.observe(host, { childList: true, subtree: true });
    return () => observer.disconnect();
  }

  features.register("recommendations", Object.freeze({ list, mount }));
})();
