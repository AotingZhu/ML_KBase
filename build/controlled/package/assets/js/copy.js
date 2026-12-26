(() => {
  "use strict";

  function fallback(text, reason) {
    const prior = document.activeElement;
    const selection = window.getSelection();
    const range = selection?.rangeCount && [
      selection.anchorNode, selection.anchorOffset, selection.focusNode, selection.focusOffset
    ];
    const field = prior?.selectionStart != null &&
      [prior.selectionStart, prior.selectionEnd, prior.selectionDirection];
    const left = window.scrollX;
    const top = window.scrollY;
    const area = document.createElement("textarea");
    let ok = false;
    try {
      area.readOnly = true;
      area.style.cssText = "position:fixed;left:-10000px;top:0;user-select:text";
      area.value = text;
      document.body.append(area);
      area.focus({ preventScroll: true });
      area.select();
      ok = document.activeElement === area && area.value.length > 0 &&
        area.selectionStart === 0 && area.selectionEnd === area.value.length &&
        document.execCommand("copy") === true;
    } catch {
      ok = false;
    } finally {
      area.remove();
      prior?.focus({ preventScroll: true });
      if (range) selection.setBaseAndExtent(...range);
      else selection?.removeAllRanges();
      if (field) prior.setSelectionRange(...field);
      if (window.scrollX !== left || window.scrollY !== top) {
        window.scrollTo({ left, top, behavior: "instant" });
      }
    }
    return { ok, path: "execCommand", reason };
  }

  async function copy(text) {
    if (typeof text !== "string") return { ok: false, path: "none", reason: "invalid" };
    let pending, available;
    try {
      const clipboard = window.isSecureContext && navigator.clipboard;
      available = typeof clipboard?.writeText === "function";
      if (available) pending = clipboard.writeText(text);
    } catch {
      return fallback(text, "sync-error");
    }
    if (!available) return fallback(text, "unavailable");
    try {
      await pending;
      return { ok: true, path: "writeText" };
    } catch {
      // 异步返回时不能沿用点击时的激活状态。
      if (navigator.userActivation?.isActive) return fallback(text, "rejected");
      return { ok: false, path: "writeText", reason: "rejected" };
    }
  }

  MLKB.features.register("copy", Object.freeze({ copyCode: copy, copyLatex: copy }));
})();
