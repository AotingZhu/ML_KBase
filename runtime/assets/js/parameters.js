(() => {
  "use strict";

  function check(ok, reason) {
    if (!ok) throw new Error(reason);
  }

  function named(value) {
    return typeof value === "string" && value.trim() !== "";
  }

  // 定义和手输走同一校验路径。向计算传十进制文本，避免大整数或细步长被 Number 舍入。
  function decimal(text, precision) {
    if (!named(text)) return;
    const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(text);
    if (!match) return;
    const [, sign, whole, fraction = ""] = match;
    if (fraction.length > precision) return;
    const units = BigInt(whole + fraction.padEnd(precision, "0"));
    return sign === "-" ? -units : units;
  }

  function numericText(value) {
    check(typeof value === "string" || Number.isFinite(value), "数值定义错误");
    return String(value);
  }

  function field(def) {
    const { id, min, max, precision, step, options } = def;
    const label = def.label ?? id;
    check(named(id) && named(label), "缺少参数标识或名称");
    if (options !== undefined) {
      check(Array.isArray(options) && options.length && options.every(named) &&
        new Set(options).size === options.length &&
        [min, max, precision, step].every(v => v === undefined), "选项错误 " + id);
      return { id, label, options, valid: text => options.includes(text) };
    }
    check(Number.isSafeInteger(precision) && precision >= 0, "精度错误 " + id);
    const parse = text => decimal(text, precision);
    const low = parse(numericText(min)), high = parse(numericText(max));
    const stride = step === undefined ? 1n : parse(numericText(step));
    check(low !== undefined && high !== undefined && low <= high && stride > 0n,
      "范围或步长错误 " + id);
    const hint = min + " 至 " + max + "，最多 " + precision + " 位小数" +
      (step === undefined ? "" : "，步长 " + step);
    function valid(text) {
      const units = parse(text);
      return units !== undefined && units >= low && units <= high && (units - low) % stride === 0n;
    }
    return { id, label, hint, valid };
  }

  function prepare(definition, features) {
    const { parameters, presets = [] } = definition;
    check(Array.isArray(parameters) && parameters.length, "缺少参数");
    const fields = parameters.map(field);
    check(new Set(fields.map(f => f.id)).size === fields.length, "重复参数");
    check(features.independent === true && features.reset === true &&
      typeof features.joint === "boolean" && (!features.joint || fields.length > 1) &&
      features.preciseInput === fields.some(f => !f.options) &&
      Array.isArray(presets) && features.presets === (presets.length > 0), "参数能力不符");

    function group(values) {
      check(values && typeof values === "object" && !Array.isArray(values) && Object.keys(values).length === fields.length,
        "需要完整参数组");
      return Object.fromEntries(fields.map(({ id, valid, options }) => {
        const value = values[id];
        const text = options ? value : numericText(value);
        check(Object.hasOwn(values, id) && valid(text), "定义值无效 " + id);
        return [id, text];
      }));
    }

    const defaults = group(Object.fromEntries(parameters.map(p => [p.id, p.default])));
    const choices = presets.map(({ label, values }) => {
      check(named(label), "预设缺少名称");
      return { label, values: group(values) };
    });
    return { fields, defaults, choices };
  }

  function add(parent, tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  function mount(detail) {
    const { pointId } = detail.read();
    const slot = detail.slots.parameters;
    const rows = MLKB.data.get("requirements").filter(row => row.id === pointId);
    check(rows.length === 1 && rows[0].ready === true, "适用清单错误 " + pointId);
    if (rows[0].parameters === false) return;
    check(rows[0].parameters === true && slot?.dataset.slot === "parameters" &&
      slot.closest(".mlkb-detail")?.dataset.pointId === pointId, "参数容器错误 " + pointId);
    const defs = MLKB.data.get("parameters").filter(row => row.id === pointId);
    const compute = MLKB.points.get(pointId)?.compute;
    check(defs.length === 1 && typeof compute === "function", "缺少唯一参数定义或计算 " + pointId);
    const { fields, defaults, choices } = prepare(defs[0], rows[0].parameterFeatures);
    const root = document.createElement("fieldset");
    add(root, "legend", "调整参数");
    const controls = new Map();
    let revision = 0;
    let applied;

    for (const { id, label, hint, options } of fields) {
      const line = add(add(root, "div"), "label", label + " ");
      const control = add(line, options ? "select" : "input");
      control.name = id;
      if (options) {
        for (const option of options) add(control, "option", option).value = option;
      } else {
        control.type = "text";
        control.autocomplete = "off";
        add(line, "small", "（" + hint + "）");
      }
      controls.set(id, control);
    }
    function raw() {
      return Object.fromEntries([...controls].map(([id, control]) => [id, control.value]));
    }

    function button(label, values) {
      const button = add(root, "button", label);
      button.type = "button";
      button.addEventListener("click", () => apply(values));
    }
    for (const choice of choices) button(choice.label, choice.values);
    button("恢复默认参数", defaults);
    const status = add(root, "div");
    status.setAttribute("role", "status");
    const output = add(root, "output");

    // 无效输入也推进版本，取消所有尚未提交的旧请求。
    async function apply(group) {
      if (root.parentNode !== slot || !slot.isConnected) return;
      if (group) {
        for (const [id, control] of controls) control.value = group[id];
      }
      const version = ++revision;
      const current = () => revision === version && root.parentNode === slot && slot.isConnected;
      const values = Object.freeze(raw());
      let valid = true;
      for (const f of fields) {
        const ok = f.valid(values[f.id]);
        controls.get(f.id).setAttribute("aria-invalid", String(!ok));
        if (!ok) valid = false;
      }
      if (!valid) {
        status.textContent = "输入无效，本次更改未生效";
        return;
      }
      status.textContent = "计算中…";
      try {
        const response = await compute(values);
        if (!current()) return;
        // 兼容已有受控包的标量返回。需要过程状态时使用 {result, state}。
        const { result, state } = typeof response === "object" && response !== null
          ? response : { result: response };
        check(named(result) || Number.isFinite(result), "计算结果无效");
        const next = structuredClone({ pointId, values, result, state });
        const summary = fields.map(f => f.label + " = " + values[f.id]).join("，");
        applied = next;
        output.textContent = "已生效：" + summary + "。结果：" + result;
        status.textContent = "";
        root.dispatchEvent(new CustomEvent("parameterchange", {
          bubbles: true, detail: structuredClone(next)
        }));
      } catch {
        if (current()) status.textContent = "计算失败，本次更改未生效";
      }
    }

    root.addEventListener("input", () => apply());
    slot.replaceChildren(root);
    apply(defaults);
    return Object.freeze({
      read: () => ({ raw: raw(), applied: structuredClone(applied) }),
      destroy() {
        ++revision;
        root.remove();
      }
    });
  }

  MLKB.features.register("parameters", Object.freeze({ mount }));
})();
