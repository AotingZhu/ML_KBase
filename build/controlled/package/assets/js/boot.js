(() => {
  "use strict";

  const status = document.querySelector('[role="status"]');
  const manifest = "assets/js/manifest.js";
  const stages = ["identity", "relations", "details", "text", "features", "points"];
  const targets = [];
  let active;
  let plan;
  let failed = false;

  function fail(reason) {
    if (failed) return;
    failed = true;
    status.dataset.state = "error";
    status.textContent = "启动失败：" + reason;
  }

  function check(condition, reason) {
    if (!condition) throw new Error(reason);
  }

  // 必填视图和知识点。可选段的空位保留，解码前先分段。
  function validate(parts) {
    check(Array.isArray(parts) && parts.length >= 2 && parts.length <= 5 &&
      parts[0] && parts[1] && Array.from(parts).every(p => typeof p === "string"),
      "目标片段格式错误：" + String(parts));
    return parts;
  }

  const fragment = Object.freeze({
    encode(parts) {
      return "#" + validate(parts).map(encodeURIComponent).join("/");
    },
    decode(hash) {
      check(typeof hash === "string" && hash.startsWith("#"), "无效片段：" + hash);
      return validate(hash.slice(1).split("/").map(decodeURIComponent));
    }
  });

  function registry(zone) {
    const entries = new Map();
    return Object.freeze({
      get: id => entries.get(id),
      register(id, value, links = []) {
        try {
          check(active && active.script === document.currentScript && active.zone === zone,
            "注册顺序或区域错误：" + zone + "/" + id);
          check(!entries.has(id), "重复注册：" + id);
          check(id === active.id, "注册顺序错误：期望 " + active.id + "，实际 " + id);
          check(value != null && Array.isArray(links), "注册内容缺失或目标列表错误：" + id);
          for (const hash of links) targets.push({ source: active.src, hash });
          entries.set(id, value);
        } catch (error) {
          fail((active?.src || zone) + " · " + error.message);
        }
      }
    });
  }

  function define(groups, hooks) {
    if (plan || !active || active.src !== manifest || active.script !== document.currentScript) {
      fail(manifest + " · 重复或乱序定义");
      return;
    }
    plan = { groups, hooks };
  }

  const api = Object.freeze({
    data: registry("data"), features: registry("features"), points: registry("points"),
    fragment, define
  });
  Object.defineProperty(window, "MLKB", { value: api });

  // 先核对整张清单，禁止错误路径进入浏览器的加载队列。
  function resources(groups) {
    const files = new Set([manifest, "assets/js/boot.js"]);
    const keys = new Set();
    const queue = [];
    for (const [i, stage] of stages.entries()) {
      const group = groups?.[i];
      check(group?.[0] === stage && Array.isArray(group[1]),
        manifest + " · 缺少阶段或顺序错误：期望 " + stage + "，实际 " + group?.[0]);
      const zone = i < 4 ? "data" : stage;
      const dir = zone === "features" ? "js" : zone;
      for (const item of group[1]) {
        const { src, id } = item || {};
        check(typeof src === "string" && src.startsWith("assets/" + dir + "/") &&
          /^assets\/(?:[a-z0-9_-]+\/)+[a-z0-9_-]+\.js$/.test(src) &&
          !/(?:^|\/)(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\/|\.)/.test(src),
          stage + " · 非法资源路径：" + src);
        check(!files.has(src), "重复资源：" + src);
        check(typeof id === "string" && id.trim() && !keys.has(zone + "/" + id),
          src + " · 缺少或重复标识：" + id);
        files.add(src);
        keys.add(zone + "/" + id);
        queue.push({ src, zone, id });
      }
    }
    check(groups.length === stages.length, manifest + " · 多余阶段：" + groups[stages.length]?.[0]);
    return queue;
  }

  function load(item) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      active = { ...item, script };
      script.async = false;
      script.src = item.src;
      script.onerror = () => reject(new Error("资源加载失败：" + item.src));
      script.onload = resolve;
      document.head.append(script);
    });
  }

  function scriptError(event) {
    fail(active.src + " · " + event.message);
  }

  async function boot() {
    status.textContent = "正在核对本地资源…";
    const css = getComputedStyle(document.documentElement);
    check(css.getPropertyValue("--mlkb-entry-loaded").trim() === "1", "缺少 assets/css/entry.css");
    window.addEventListener("error", scriptError);
    try {
      await load({ src: manifest });
      if (failed) return;
      check(plan && typeof plan.hooks?.start === "function", manifest + " · 缺少清单或启动函数");
      for (const item of resources(plan.groups)) {
        await load(item);
        if (failed) return;
        check(api[item.zone].get(item.id) != null, item.src + " · 缺少注册：" + item.id);
      }
    } finally {
      window.removeEventListener("error", scriptError);
      active = null;
    }

    if (location.hash) targets.push({ source: "index.html", hash: location.hash });
    let initial;
    for (const { source, hash } of targets) {
      try {
        const parts = fragment.decode(hash);
        check(plan.hooks.resolve?.(parts) === true, "目标不存在");
        if (source === "index.html") initial = parts;
      } catch (error) {
        throw new Error(source + " · " + hash + " · " + error.message);
      }
    }
    if (failed) return;
    try {
      plan.hooks.start(initial);
      if (!failed) status.dataset.state = "ready";
    } catch (error) {
      fail(manifest + " · start · " + error.message);
    }
  }

  boot().catch(error => fail(error.message));
})();
