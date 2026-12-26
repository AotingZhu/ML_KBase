(() => {
  "use strict";
  const { data, features, fragment } = MLKB;
  const targets = data.get("targets");
  const locations = data.get("locations");

  // '?' in a real ID is encoded by T01. Strip only our envelope before
  // boot validates the initial fragment (including a reload or pasted URL).
  const visit = /\?visit=[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.\d+$/;
  function canonical(hash) {
    return hash.replace(visit, "");
  }
  history.scrollRestoration = "manual";
  if (visit.test(location.hash)) history.replaceState(null, "", canonical(location.hash));

  function resolve(hash) {
    try {
      const parts = fragment.decode(hash);
      const target = targets.locate(parts);
      if (target) return { parts, target };
    } catch {
      // Malformed escapes and wrong segment counts are not navigable.
    }
  }

  // Both HTML and SVG use href, never a click-only surrogate.
  function link(anchor, parts, newTab = false) {
    const target = targets.locate(parts);
    if (!target) throw new Error("导航目标不存在");
    anchor.setAttribute("href", fragment.encode(parts));
    anchor.dataset.pointId = target.point.id;
    if (newTab) {
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noopener");
    } else {
      anchor.removeAttribute("target");
    }
    return anchor;
  }

  function add(parent, tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  function paths(host) {
    const nav = add(host, "nav");
    nav.className = "mlkb-paths";
    nav.setAttribute("aria-label", "学习路径");
    function group(label) {
      const panel = add(nav, "details");
      add(panel, "summary", label);
      return panel;
    }
    function list(panel, rows, flow) {
      const items = add(panel, flow ? "ol" : "ul");
      for (const { branch, targetId } of rows) {
        const item = add(items, "li", flow ? branch + " · " : "");
        link(add(item, "a", locations.resolve(targetId).name), ["detail", targetId]);
      }
    }
    const flow = group("流程学习");
    list(flow, locations.flow, true);
    const model = group("模型学习");
    for (const branch of locations.modelBranches) {
      add(model, "h3", branch);
      list(model, locations.model(branch), false);
    }
    return [flow, model];
  }

  function anchorFor(event) {
    const node = event.target.closest?.("a[href]");
    if (node?.getAttribute("href").startsWith("#detail/")) return node;
  }

  function tooltips() {
    const tip = add(document.body, "div");
    tip.className = "mlkb-summary";
    tip.setAttribute("role", "tooltip");
    const hide = () => { tip.hidden = true; };
    hide();
    document.addEventListener("mouseover", event => {
      const anchor = anchorFor(event);
      const hit = anchor && resolve(anchor.getAttribute("href"));
      if (!hit) return hide();
      tip.textContent = hit.target.point.summary;
      tip.hidden = false;
      const rect = anchor.getBoundingClientRect();
      tip.style.left = Math.max(0, Math.min(rect.left, innerWidth - tip.offsetWidth - 12)) + "px";
      tip.style.top = Math.max(0, rect.bottom + tip.offsetHeight + 8 <= innerHeight
        ? rect.bottom + 6 : rect.top - tip.offsetHeight - 6) + "px";
    });
    document.addEventListener("mouseout", hide);
    window.addEventListener("scroll", hide, true);
    return hide;
  }

  function mount(host, initial) {
    const session = crypto.randomUUID();
    const entries = [];
    let cursor = -1;
    let serial = 0;
    let view;
    let pending;
    const back = add(host, "button", "返回");
    back.type = "button";
    back.className = "mlkb-back";
    const panels = paths(host);
    const content = add(host, "div");
    const hideTip = tooltips();

    // Prefer the actual departure block. Capture a nearby landmark on
    // scroll too, since native Back has no preceding link click.
    function save(source) {
      const entry = entries[cursor];
      if (!entry || pending) return;
      let node = source?.closest("[data-anchor], [data-step], summary");
      if (!node) {
        for (const candidate of content.querySelectorAll("[data-anchor], [data-step], summary")) {
          const rect = candidate.getBoundingClientRect();
          if (rect.height && rect.bottom > 0 && rect.top < innerHeight) {
            node = candidate;
            break;
          }
        }
      }
      let parts;
      if (node?.closest("[data-module]") && content.contains(node) && view) {
        parts = ["detail", entry.parts[1], node.closest("[data-module]").dataset.module,
          node.closest("[data-step]")?.dataset.step || "", node.dataset.anchor || ""];
      }
      entry.snapshot = {
        state: view?.read(), paths: panels.map(panel => panel.open),
        parts, top: parts && node.getBoundingClientRect().top, x: scrollX, y: scrollY
      };
    }

    async function restore(entry) {
      const snapshot = entry.snapshot;
      await document.fonts.ready;
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      if (pending !== entry) return;
      const node = snapshot.parts && view.nodeFor(snapshot.parts);
      const y = node ? scrollY + node.getBoundingClientRect().top - snapshot.top : snapshot.y;
      window.scrollTo({ left: snapshot.x, top: y, behavior: "instant" });
      pending = undefined;
      save();
    }

    function show(entry, field) {
      hideTip();
      pending = undefined;
      back.disabled = cursor === 0;
      const { parts, snapshot } = entry;
      panels.forEach((panel, i) => { panel.open = snapshot?.paths[i] ?? !entry.hash; });
      if (!parts) {
        view = undefined;
        content.textContent = entry.hash ? "导航目标不存在" : "";
      } else if (view?.read().pointId !== parts[1] || (!snapshot && parts.length === 2)) {
        view = features.get("detail").mount(content, parts[1]);
      }
      if (snapshot) {
        // T08 emits detailchange synchronously from restore(). Suppress
        // intermediate saves until layout and the offset are both restored.
        pending = entry;
        if (view) view.restore(snapshot.state);
        restore(entry);
        return;
      }
      const node = view?.locate(parts, field);
      if (!view) window.scrollTo(0, 0);
      save();
      return node;
    }

    function append(hash, parts, field) {
      entries.splice(cursor + 1);
      entries.push({ hash, parts, key: window.navigation?.currentEntry?.key });
      cursor = entries.length - 1;
      return show(entries[cursor], field);
    }

    function numbered(parts) {
      return fragment.encode(parts) + "?visit=" + session + "." + (++serial);
    }

    function go(parts, field, source) {
      if (!targets.resolve(parts)) return;
      save(source);
      const hash = numbered(parts);
      history.pushState(null, "", hash);
      return append(hash, parts.slice(), field);
    }

    function sync() {
      const hash = location.hash;
      // popstate and hashchange can describe the very same traversal.
      // When available the native entry key also distinguishes a fresh
      // paste of the initial (unnumbered) URL from traversal to that URL.
      const key = window.navigation?.currentEntry?.key;
      const matches = entry => entry.hash === hash && entry.key === key;
      if (matches(entries[cursor])) return;
      save();
      const index = entries.findIndex(matches);
      if (index !== -1) {
        cursor = index;
        show(entries[index]);
        return;
      }
      const hit = hash && resolve(canonical(hash));
      if (!hit) return append(hash);
      const fresh = numbered(hit.parts);
      history.replaceState(null, "", fresh);
      append(fresh, hit.parts);
    }

    // Capture the directory click before T08's local locate handler.
    document.addEventListener("click", event => {
      const anchor = anchorFor(event);
      const target = anchor?.getAttribute("target");
      if (!anchor || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || anchor.hasAttribute("download") ||
          (target && target !== "_self")) return;
      event.preventDefault();
      const hit = resolve(anchor.getAttribute("href"));
      if (hit) go(hit.parts, undefined, anchor);
    }, true);
    back.addEventListener("click", () => history.back());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    window.addEventListener("scroll", () => save());
    host.addEventListener("detailchange", () => save());
    for (const panel of panels) panel.addEventListener("toggle", () => save());
    append(location.hash, initial);
    return Object.freeze({ go, current: () => view });
  }

  features.register("navigation", Object.freeze({ mount, link }));
})();
