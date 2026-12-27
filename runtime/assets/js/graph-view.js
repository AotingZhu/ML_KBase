(() => {
  "use strict";
  const titles = {
    dimension: "维度知识图谱", references: "跨维度引用图谱",
    prerequisite: "前置依赖图谱", advancement: "后续进阶图谱"
  };
  const dimensions = { flow: "流程", model: "模型" };
  const types = ["前置依赖", "后续进阶", "包含与从属", "并列关系", "相似与易混淆",
    "对比与替代", "原理与应用", "流程先后", "改进与演化"];
  const relation = edge => types[Number(edge.type.slice(4)) - 58];
  const point = c => ({ x: 106 + c.x * 220, y: 45 + c.y * 82 });

  function add(parent, tag, text) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
  }
  function svg(parent, tag, attrs, text) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
  }
  function button(parent, label, action) {
    const el = add(parent, "button", label);
    el.type = "button";
    el.onclick = action;
    return el;
  }
  function field(parent, label, tag) {
    return add(add(parent, "label", label + " "), tag);
  }
  function option(select, value, label) {
    select.add(new Option(label, value));
  }

  function mount(host, full, locations = MLKB.data.get("locations"), grades = MLKB.data.get("grades")) {
    const visible = MLKB.features.get("graphs").visible;
    const link = MLKB.features.get("navigation").link;
    const name = id => locations.resolve(id).name;
    const queryable = full.kind !== "references";
    const start = queryable && MLKB.features.get("paths").createQuery();
    const levels = queryable && new Map(grades.map(row => [row.id, row.finalLevel]));
    // Keep parallel and reverse relations distinguishable when filters change.
    const pairs = new Map();
    const bends = new Map();
    for (const edge of full.edges) {
      const pair = JSON.stringify([edge.fromId, edge.toId].sort());
      if (!pairs.has(pair)) pairs.set(pair, []);
      pairs.get(pair).push(edge);
    }
    for (const group of pairs.values()) {
      group.forEach((edge, i) => bends.set(edge,
        (i - (group.length - 1) / 2) * 26 * (edge.fromId < edge.toId ? 1 : -1)));
    }
    const section = add(host, "section");
    section.className = "mlkb-graph";
    const title = titles[full.kind] + (full.dimension ? " · " + dimensions[full.dimension] : "");
    add(section, "h2", title);
    const toolbar = add(section, "div");
    const search = field(toolbar, "搜索知识点", "input");
    search.type = "search";
    const hits = field(toolbar, "定位结果", "select");
    const searchMessage = add(toolbar, "output");
    let level, from, to, run, next, result, progress;
    if (queryable) {
      level = field(toolbar, "重要等级", "select");
      option(level, "", "全部等级");
      for (const value of ["核心", "重要", "一般"]) option(level, value, value);
      level.onchange = render;
    }
    const branches = add(section, "fieldset");
    add(branches, "legend", "展开分支");
    const expanded = new Set(full.initial.expanded);
    const switches = new Map();
    for (const branch of full.branches) {
      const caption = branch.dimension ? dimensions[branch.dimension] + " · " + branch.branch :
        name(branch.fromId) + " → " + name(branch.toId);
      const label = add(branches, "label");
      const toggle = add(label, "input");
      toggle.type = "checkbox";
      label.append(caption);
      switches.set(branch.key, toggle);
      toggle.onchange = () => {
        if (toggle.checked) expanded.add(branch.key);
        else expanded.delete(branch.key);
        render();
      };
    }

    if (queryable) {
      const panel = add(section, "fieldset");
      add(panel, "legend", "关联路径");
      from = field(panel, "起点", "select");
      to = field(panel, "终点", "select");
      for (const select of [from, to]) {
        option(select, "", "请选择");
        for (const id of full.ids) option(select, id, name(id) + " (" + id + ")");
        select.onchange = () => { clearQuery(); render(); };
      }
      run = button(panel, "查询路径", query);
      next = button(panel, "查看下一条", () => {
        next.disabled = true;
        progress.textContent = "查询中…";
        handle.next();
      });
      result = add(panel, "output");
      progress = add(panel, "output");
    }
    const controls = add(section, "div");
    button(controls, "放大", () => zoom(1.25));
    button(controls, "缩小", () => zoom(0.8));
    button(controls, "恢复初始视图", reset);
    const note = add(section, "output");
    const canvas = svg(section, "svg", { viewBox: "0 0 760 360", width: "100%",
      height: 360, "aria-label": title + "，拖动空白处平移" });
    const layer = svg(canvas, "g", {});
    let view, path, handle, drag;
    function transform() {
      layer.setAttribute("transform", 'translate(' + view.x + ' ' + view.y + ') scale(' + view.scale + ')');
    }
    function zoom(factor) {
      const scale = Math.max(0.1, Math.min(8, view.scale * factor));
      const ratio = scale / view.scale;
      view = { scale, x: 380 + (view.x - 380) * ratio, y: 180 + (view.y - 180) * ratio };
      transform();
    }
    function cursor(event) {
      return new DOMPoint(event.clientX, event.clientY).matrixTransform(canvas.getScreenCTM().inverse());
    }
    canvas.onpointerdown = event => {
      if (event.button || drag || event.target.closest("a")) return;
      drag = { id: event.pointerId, at: cursor(event) };
      canvas.setPointerCapture(drag.id);
    };
    canvas.onpointermove = event => {
      if (drag?.id !== event.pointerId) return;
      const at = cursor(event);
      view.x += at.x - drag.at.x;
      view.y += at.y - drag.at.y;
      drag.at = at;
      transform();
    };
    canvas.onlostpointercapture = () => { drag = undefined; };

    function clearQuery() {
      handle?.cancel();
      path = handle = undefined;
      if (queryable) {
        next.disabled = true;
        run.disabled = !from.value || !to.value || from.value === to.value;
        result.textContent = progress.textContent = "";
      }
    }
    function query() {
      clearQuery();
      render();
      progress.textContent = "查询中…";
      handle = start(full, from.value, to.value, response => {
        progress.textContent = "";
        if (response.status === "path") {
          path = response;
          const segments = path.steps.map(step => {
            const forward = step.edges.some(e => e.fromId === step.fromId);
            const backward = step.edges.some(e => e.fromId === step.toId);
            const arrow = backward ? (forward ? "↔" : "←") : "→";
            return "〔" + relation(step) + " " + arrow + "〕" + name(step.toId);
          });
          result.textContent = [name(path.ids[0]), ...segments].join(" ") + "（" + path.length + " 段）";
          fitPath();
          next.disabled = false;
        } else {
          progress.textContent = response.status === "done" ? "已查看全部路径" : response.message;
        }
        render();
      });
    }
    function fitPath() {
      const ids = new Set(path.ids);
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (const c of full.initial.coordinates) {
        if (!ids.has(c.id)) continue;
        const p = point(c);
        left = Math.min(left, p.x - 106);
        right = Math.max(right, p.x + 106);
        top = Math.min(top, p.y - 38);
        bottom = Math.max(bottom, p.y + 38);
      }
      const scale = Math.min(view.scale, 760 / (right - left), 360 / (bottom - top));
      view = { scale, x: 380 - (right + left) * scale / 2, y: 180 - (bottom + top) * scale / 2 };
    }
    function drawEdge(edge, coords, selected) {
      const a = coords.get(edge.fromId), b = coords.get(edge.toId);
      const color = selected ? "#a63e13" : "#738494";
      const group = svg(layer, "g", { stroke: color, "stroke-width": selected ? 3 : 1.5 });
      svg(group, "title", {}, name(edge.fromId) + " → " + name(edge.toId) + " · " + relation(edge));
      const dx = b.x - a.x, dy = b.y - a.y;
      const distance = Math.hypot(dx, dy);
      const bend = bends.get(edge);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const cx = mx - dy / distance * bend, cy = my + dx / distance * bend;
      svg(group, "path", { d: `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`, fill: "none" });
      const angle = Math.atan2(dy, dx) * 180 / Math.PI;
      svg(group, "path", { d: "M -5 -4 L 3 0 L -5 4", fill: "none",
        transform: 'translate(' + (mx+cx)/2 + ' ' + (my+cy)/2 + ') rotate(' + angle + ')' });
    }
    function render(center = false) {
      const include = id => !level?.value || levels.get(id) === level.value;
      const base = visible(full, { expanded });
      const reached = new Set(base.ids);
      const extra = new Set(path?.ids);
      if (hits.value) extra.add(hits.value);
      const edges = new Set(path?.steps.flatMap(step => step.edges));
      const shown = visible(full, { expanded, include, temporaryIds: extra, temporaryEdges: edges });
      const reasons = [];
      for (const id of extra) {
        const why = [];
        if (!reached.has(id)) why.push("分支收起");
        if (!include(id)) why.push("等级筛选");
        if (why.length) reasons.push(name(id) + "（" + why.join("、") + "）");
      }
      note.textContent = reasons.length ? "为显示定位或路径结果，临时展示：" + reasons.join("、") : "";
      for (const branch of full.branches) {
        const toggle = switches.get(branch.key);
        toggle.checked = expanded.has(branch.key);
        toggle.disabled = !!branch.fromId && !reached.has(branch.fromId);
      }
      layer.replaceChildren();
      const coords = new Map(shown.coordinates.map(c => [c.id, point(c)]));
      for (const edge of shown.edges) if (!edges.has(edge)) drawEdge(edge, coords, false);
      for (const edge of edges) drawEdge(edge, coords, true);
      for (const c of shown.coordinates) {
        const { x, y } = point(c);
        const anchor = link(svg(layer, "a", {}), ["detail", c.id]);
        const selected = extra.has(c.id);
        svg(anchor, "rect", { x: x-96, y: y-28, width: 192, height: 56, rx: 7,
          stroke: selected ? "#ae4719" : "#548079", fill: selected ? "#fff2db" : "#eef7f4" });
        const box = svg(anchor, "svg", { x: x-92, y: y-24, width: 184, height: 48 });
        svg(box, "text", { x: 92, y: 20, "text-anchor": "middle" }, name(c.id));
        const caption = c.position ? dimensions[c.position.dimension] + " · " + c.position.branch +
          (c.position.role === "primary" ? " · 主归属" : " · 引用") : levels.get(c.id);
        svg(box, "text", { x: 92, y: 39, "font-size": 12, "text-anchor": "middle" }, caption);
        svg(anchor, "title", {}, name(c.id) + " · " + caption);
      }
      if (center === true && hits.value) {
        const p = point(shown.coordinates.find(c => c.id === hits.value));
        view.x = 380 - p.x * view.scale;
        view.y = 180 - p.y * view.scale;
      }
      transform();
    }
    function searchAll() {
      const term = search.value.trim();
      hits.replaceChildren();
      if (term) for (const id of full.ids) {
        if (name(id).includes(term) || id.includes(term)) option(hits, id, name(id) + " (" + id + ")");
      }
      hits.disabled = !hits.length;
      searchMessage.textContent = term && !hits.length ? "未找到匹配内容" : "";
      render(true);
    }
    hits.onchange = () => render(true);
    search.oninput = searchAll;
    function reset() {
      clearQuery();
      if (queryable) {
        from.value = to.value = level.value = "";
        run.disabled = true;
      }
      expanded.clear();
      full.initial.expanded.forEach(key => expanded.add(key));
      view = { ...full.initial.view };
      search.value = "";
      searchAll();
    }
    reset();
    return Object.freeze({ destroy() { clearQuery(); section.remove(); } });
  }
  MLKB.features.register("graph-view", Object.freeze({ mount }));
})();
