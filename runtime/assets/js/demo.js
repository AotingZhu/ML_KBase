(() => {
  "use strict";

  const inline = MLKB.data.get("inline");
  const instances = new WeakMap();
  // 逐点脚本只返回无命名空间声明的 SVG。由浏览器提供标准 SVG 命名空间。
  const svgNamespace = new DOMParser().parseFromString("<svg/>", "text/html").querySelector("svg").namespaceURI;

  function graphic(xml) {
    if (typeof xml !== "string" || !/^<svg[\s>]/.test(xml)) throw Error("缺少 SVG 图形");
    return inline(xml.replace("<svg", '<svg xmlns="' + svgNamespace + '"'));
  }

  function timeline(plan, controls) {
    const { duration = 0, steps = [], frame } = plan;
    if (typeof frame !== "function" || !Number.isFinite(duration) ||
        (controls.playPauseResume ? duration <= 0 : duration !== 0) ||
        !Array.isArray(steps) || (controls.jump ? !steps.length : steps.length)) {
      throw Error("时序与演示类型不符");
    }
    let previous = -1;
    for (const { at, label } of steps) {
      if (!Number.isFinite(at) || at < 0 || at <= previous || at > duration ||
          typeof label !== "string" || !label.trim()) throw Error("关键步骤错误");
      previous = at;
    }
    return { duration, steps, frame };
  }

  function button(parent, text, click) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = text;
    node.addEventListener("click", click);
    parent.append(node);
    return node;
  }

  function mount(detail, parameters) {
    const { pointId } = detail.read();
    const rows = MLKB.data.get("requirements").filter(row => row.id === pointId);
    const row = rows[0];
    if (rows.length !== 1 || row.ready !== true) throw Error("适用清单错误 " + pointId);
    const controls = row.demoControls;
    if (!row.dynamic && !controls) return;
    const demo = MLKB.points.get(pointId)?.demo;
    if (!controls || typeof demo !== "function" || typeof inline !== "function") {
      throw Error("缺少演示能力或图形工厂 " + pointId);
    }
    // 静态已足够但主动提供演示时，T08 未预留 dynamic 插槽。
    const slot = row.dynamic ? detail.slots.dynamic :
      detail.nodeFor(["detail", pointId, "E"]) ?? detail.nodeFor(["detail", pointId]);
    const article = slot?.closest(".mlkb-detail");
    if (!slot?.isConnected || article?.dataset.pointId !== pointId ||
        (row.dynamic && slot.dataset.slot !== "dynamic")) throw Error("演示容器错误 " + pointId);
    const source = detail.slots.parameters;
    if ((parameters && (!row.parameters || source?.closest(".mlkb-detail") !== article ||
        typeof parameters.read !== "function")) || (!parameters && controls.type === "manual")) {
      throw Error("参数实例错误 " + pointId);
    }

    instances.get(slot)?.destroy();
    const root = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = "动态演示";
    const view = document.createElement("div");
    const jumps = document.createElement("div");
    root.append(legend, view);
    slot.append(root);
    let plan;
    let time = 0;
    let step = -1;
    let request = null;
    let destroyed = false;
    const active = () => !destroyed && root.isConnected && root.parentNode === slot;

    function stop() {
      if (request !== null) cancelAnimationFrame(request);
      request = null;
    }

    function pause() {
      stop();
      if (toggle) toggle.textContent = time > 0 && time < plan.duration ? "继续" : "播放";
    }

    function fail(error) {
      stop();
      plan = undefined;
      time = 0;
      step = -1;
      jumps.replaceChildren();
      if (toggle) {
        toggle.textContent = "播放";
        toggle.disabled = resetButton.disabled = true;
      }
      view.textContent = "演示失败 " + pointId + " · " + (error?.message ?? String(error));
    }

    function show(next) {
      const index = plan.steps.findLastIndex(item => item.at <= next);
      const svg = graphic(plan.frame({ time: next, step: index }));
      view.replaceChildren(svg);
      time = next;
      if (index !== step) {
        step = index;
        Array.from(jumps.children).forEach((node, i) => node.setAttribute("aria-pressed", String(i === step)));
      }
    }

    function seek(next) {
      if (!active() || !plan) return;
      try {
        show(next);
        pause();
      } catch (error) {
        fail(error);
      }
    }

    function play() {
      if (!active() || !plan) return;
      if (request !== null) return pause();
      if (time === plan.duration) seek(0);
      if (!plan) return;
      const start = performance.now() - time;
      toggle.textContent = "暂停";
      function tick(now) {
        if (!active()) return destroy();
        try {
          const next = Math.min(plan.duration, Math.max(time, now - start));
          show(next);
          if (time === plan.duration) pause();
          else request = requestAnimationFrame(tick);
        } catch (error) {
          fail(error);
        }
      }
      request = requestAnimationFrame(tick);
    }

    const toggle = controls.playPauseResume && button(root, "播放", play);
    const resetButton = toggle && button(root, "复位演示", () => seek(0));
    root.append(jumps);

    function refresh() {
      if (!active()) return destroy();
      try {
        // 事件只作通知，永远从当前参数实例取已提交的副本。
        const applied = parameters?.read().applied;
        if (parameters && !applied) {
          if (toggle) toggle.disabled = resetButton.disabled = true;
          return;
        }
        if (parameters && applied.pointId !== pointId) throw Error("生效状态错属");
        plan = timeline(demo(applied), controls);
        jumps.replaceChildren();
        step = -1;
        for (const { label, at } of plan.steps) {
          const jump = button(jumps, label, () => {
            if (jump.parentNode === jumps) seek(at);
          });
          jump.setAttribute("aria-pressed", "false");
        }
        if (toggle) toggle.disabled = resetButton.disabled = false;
        seek(0);
      } catch (error) {
        fail(error);
      }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      stop();
      if (parameters) source.removeEventListener("parameterchange", refresh);
      instances.delete(slot);
      root.remove();
      plan = undefined;
    }

    const instance = Object.freeze({
      read: () => ({ pointId, time, step, playing: request !== null }),
      reset: () => seek(0),
      destroy
    });
    instances.set(slot, instance);
    if (parameters) source.addEventListener("parameterchange", refresh);
    refresh();
    return instance;
  }

  MLKB.features.register("demo", Object.freeze({ mount }));
})();
