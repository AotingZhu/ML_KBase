(() => {
  "use strict";
  const { data, features } = MLKB;
  const records = data.get("records");
  const locations = data.get("locations");
  const labels = {
    name: "知识点名称", detailTitle: "详情标题", moduleTitle: "模块标题",
    text: "正文", code: "代码", latex: "LaTeX"
  };

  // T07B stores one continuous field, including text split by links and styles.
  function query(keyword) {
    const hits = [];
    if (!keyword) return hits;
    for (const record of records) {
      const { source } = record;
      let start = source.indexOf(keyword);
      while (start !== -1) {
        hits.push({ record, start, end: start + keyword.length });
        start = source.indexOf(keyword, start + 1);
      }
    }
    return hits;
  }

  // Source spans and DOM text offsets use UTF-16. The renderer may merge
  // adjacent spans, so a span index is not a DOM child index.
  function textRange(node, { record, start, end }) {
    const first = record.spans.find(span => span.end > start);
    const last = record.spans.find(span => span.end >= end);
    const from = first.offset + start - first.start;
    const to = last.offset + end - last.start;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let offset = 0;
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const next = offset + text.length;
      if (offset <= from && from < next) range.setStart(text, from - offset);
      if (to <= next) {
        range.setEnd(text, to - offset);
        if (range.toString() === record.source.slice(start, end)) return range;
        break;
      }
      offset = next;
    }
  }

  function locate(nav, hit) {
    const { pointId, moduleId, stepId, anchor, field } = hit.record;
    const parts = ["detail", pointId, moduleId, stepId, anchor];
    while (!parts.at(-1)) parts.pop();
    const node = nav.go(parts, field);
    if (!node) return false;
    const selection = window.getSelection();
    selection.removeAllRanges();
    if (field === "latex") {
      const formula = node.querySelector("svg");
      if (!formula) return false;
      formula.scrollIntoView({ block: "center" });
      return true;
    }
    const target = field === "code" ? node.querySelector("code") : node;
    const range = target && textRange(target, hit);
    if (!range) return false;
    selection.addRange(range);
    const rect = range.getClientRects()[0];
    if (!rect) return false;
    window.scrollBy({ top: rect.top + rect.height / 2 - innerHeight / 2, behavior: "instant" });
    return true;
  }

  function add(parent, tag, text) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    parent.append(element);
    return element;
  }

  function result(list, { record, start, end }) {
    const { pointId, moduleId, stepId, field, source, spans } = record;
    const button = add(add(list, "li"), "button");
    button.type = "button";
    const path = [locations.resolve(pointId).name];
    if (moduleId) path.push(moduleId);
    if (stepId) {
      const [, , , index, kind] = spans[0].path;
      path.push("第 " + (index + 1) + " 步" + (kind === "basis" ? "依据" : ""));
    }
    path.push(labels[field]);
    add(button, "small", path.join(" · "));
    const snippet = add(button, "span");
    let left = Math.max(0, start - 28);
    let right = Math.min(source.length, end + 28);
    // Keep both halves of a supplementary character at the snippet edges.
    if (/[\uDC00-\uDFFF]/.test(source.charAt(left))) left--;
    if (/[\uDC00-\uDFFF]/.test(source.charAt(right))) right++;
    snippet.append((left ? "…" : "") + source.slice(left, start));
    add(snippet, "mark", source.slice(start, end));
    snippet.append(source.slice(end, right) + (right < source.length ? "…" : ""));
    return button;
  }

  function mount(host, nav) {
    const form = document.createElement("form");
    form.className = "mlkb-search";
    form.setAttribute("role", "search");
    const label = add(form, "label", "全库搜索");
    const input = add(label, "textarea");
    input.rows = 1;
    input.placeholder = "输入原文、代码或 LaTeX";
    input.spellcheck = false;
    input.autocomplete = "off";
    add(form, "button", "搜索").type = "submit";
    const status = add(form, "output");
    const list = add(form, "ol");
    host.replaceChildren(form);

    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.isComposing && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
      }
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      list.replaceChildren();
      status.textContent = "";
      if (!input.value) return;
      const hits = query(input.value);
      status.textContent = hits.length ? "找到 " + hits.length + " 处匹配" : "未找到匹配内容";
      const items = document.createDocumentFragment();
      for (const hit of hits) {
        result(items, hit).addEventListener("click", () => {
          if (!locate(nav, hit)) status.textContent = "无法定位匹配内容";
        });
      }
      list.append(items);
      list.scrollTop = 0;
    });
  }

  features.register("search", Object.freeze({ query, mount }));
})();
