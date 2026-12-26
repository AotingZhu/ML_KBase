(() => {
  "use strict";
  const { data, features, fragment } = MLKB;
  const targets = data.get("targets");
  const copy = features.get("copy");

  function add(parent, tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  function button(parent, label, action) {
    const control = add(parent, "button", label);
    control.type = "button";
    control.addEventListener("click", action);
    return control;
  }

  // Keep one link across style boundaries. Only the compiled links decide navigation.
  function prose(node, block, links) {
    const styles = (block.marks || []).filter(mark => mark.type === "style");
    const cuts = new Set([0, block.source.length]);
    for (const { start, end } of [...styles, ...links]) {
      cuts.add(start);
      cuts.add(end);
    }
    let start = 0;
    let parent = node;
    for (const end of [...cuts].sort((a, b) => a - b).slice(1)) {
      const link = links.find(mark => mark.start <= start && start < mark.end);
      if (!link) parent = node;
      else if (parent === node || parent.getAttribute("href") !== link.hash) {
        parent = add(node, "a");
        parent.setAttribute("href", link.hash);
        parent.dataset.pointId = targets.locate(fragment.decode(link.hash)).point.id;
      }
      const text = block.source.slice(start, end);
      if (styles.some(mark => mark.start <= start && start < mark.end)) add(parent, "strong", text);
      else parent.append(text);
      start = end;
    }
  }

  function mount(host, pointId) {
    const point = data.get("locations").resolve(pointId);
    const page = data.get("details").find(row => row.pointId === pointId);
    const grade = data.get("grades").find(row => row.id === pointId);
    const requirements = data.get("requirements").find(row => row.id === pointId);
    if (!point || !page || !grade || !requirements || page.detailId !== point.detailId ||
        grade.finalLevel !== requirements.finalLevel) throw new Error("详情或等级错误 " + pointId);

    const root = document.createElement("article");
    root.className = "mlkb-detail";
    root.dataset.pointId = pointId;
    const name = add(root, "p", point.name);
    const title = add(root, "h2", point.detailTitle);
    add(root, "p", "最终等级 · " + grade.finalLevel);
    const nav = add(root, "nav");
    nav.setAttribute("aria-label", "内容目录");
    const tools = add(root, "div");
    const modules = new Map();
    const steps = new Map();
    const blocks = new Map();
    const links = data.get("links").filter(row => row.pointId === pointId);
    const slots = {};
    let next, back, visible;

    function graphic(parent, key) {
      const resource = data.get("graphics").find(row => row.id === pointId && row.key === key);
      if (!resource) throw new Error("缺少图形 " + pointId + "/" + key);
      parent.append(data.get("inline")(resource.svg));
    }

    function render(parent, items) {
      for (const block of items) {
        const node = add(parent, block.kind === "text" ? "p" : "div");
        node.dataset.anchor = block.anchor;
        blocks.set(block.anchor, node);
        if (block.kind === "text") {
          prose(node, block, links.filter(link => link.anchor === block.anchor));
          continue;
        }
        const math = block.kind === "latex";
        if (math) graphic(node, block.display);
        else add(add(node, "pre"), "code", block.source);
        const control = button(node, math ? "复制 LaTeX" : "复制代码", async () => {
          control.disabled = true;
          status.textContent = "";
          try {
            const result = await (math ? copy.copyLatex(block.source) : copy.copyCode(block.source));
            status.textContent = result.ok ? "已复制" : "复制失败";
          } catch {
            status.textContent = "复制失败";
          } finally {
            control.disabled = false;
          }
        });
        const status = add(node, "output");
      }
    }

    function changed() {
      root.dispatchEvent(new CustomEvent("detailchange", { bubbles: true }));
    }

    function setAll(open) {
      for (const section of modules.values()) section.open = open;
      changed();
    }
    button(tools, "全部展开", () => setAll(true));
    button(tools, "全部折叠", () => setAll(false));

    for (const item of page.modules) {
      const section = add(root, "details");
      modules.set(item.id, section);
      section.dataset.module = item.id;
      section.open = true;
      section.addEventListener("toggle", changed);
      const parts = ["detail", pointId, item.id];
      const entry = add(nav, "a", item.title);
      entry.setAttribute("href", fragment.encode(parts));
      entry.addEventListener("click", event => {
        if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
            event.shiftKey || event.altKey) return;
        event.preventDefault();
        locate(parts);
      });
      add(section, "summary", item.title);
      render(section, item.blocks);
      if (item.graphic) graphic(section, item.graphic);
      for (const step of item.derivation) {
        const panel = add(section, "section");
        panel.dataset.step = step.id;
        panel.hidden = true;
        steps.set(step.id, panel);
        add(panel, "h3", "第 " + steps.size + " 步");
        render(panel, step.body);
        add(panel, "strong", "依据");
        render(panel, step.basis);
      }
      if (item.derivation.length) {
        next = button(section, "展开下一步", () => reveal(visible + 1));
        back = button(section, "收起末步", () => reveal(visible - 1));
      }
    }
    for (const key of ["parameters", "dynamic"]) {
      if (requirements[key]) {
        const slot = add(modules.get("E") || root, "div");
        slot.dataset.slot = key;
        slots[key] = slot;
      }
    }

    function reveal(count, notify = true) {
      visible = count;
      let index = 0;
      for (const panel of steps.values()) panel.hidden = ++index > count;
      if (next) {
        next.disabled = count === steps.size;
        back.disabled = count === 0;
      }
      if (notify) changed();
    }

    function read() {
      return {
        pointId,
        modules: [...modules.keys()].filter(id => modules.get(id).open),
        steps: [...steps.keys()].slice(0, visible)
      };
    }

    function restore(state) {
      const order = [...steps.keys()];
      if (state?.pointId !== pointId || !Array.isArray(state.modules) ||
          !state.modules.every(id => modules.has(id)) || !Array.isArray(state.steps) ||
          state.steps.length > order.length || !state.steps.every((id, i) => id === order[i])) return false;
      for (const [id, section] of modules) section.open = state.modules.includes(id);
      reveal(state.steps.length);
      return true;
    }

    // Resolve before changing either layer. T09 can request a node without scrolling.
    function nodeFor(parts, field) {
      const target = targets.locate(parts);
      if (target?.point.id !== pointId) return;
      if (target.anchor) return blocks.get(target.anchor);
      if (target.stepId) return steps.get(target.stepId);
      if (target.moduleId) return modules.get(target.moduleId).firstElementChild;
      return field === "name" ? name : field === "detailTitle" ? title : root;
    }

    function locate(parts, field) {
      const node = nodeFor(parts, field);
      if (!node) return;
      const { moduleId, stepId } = targets.locate(parts);
      if (moduleId) modules.get(moduleId).open = true;
      if (stepId) reveal(Math.max(visible, [...steps.keys()].indexOf(stepId) + 1), false);
      node.scrollIntoView({ block: "start" });
      changed();
      return node;
    }

    reveal(0, false);
    host.replaceChildren(root);
    return { read, restore, locate, nodeFor, slots };
  }

  features.register("detail", Object.freeze({ mount }));
})();
