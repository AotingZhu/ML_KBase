// 只从已核过的本地图形表创建新节点。静态、动态与图谱共用同一序列。
(() => {
  "use strict";
  let serial = 0;
  const elements = new Set(("svg g defs path use circle ellipse rect line polygon polyline " +
    "clipPath mask linearGradient radialGradient stop marker").split(" "));
  const attributes = new Set(("id version width height viewBox preserveAspectRatio transform d " +
    "x y x1 y1 x2 y2 r rx ry cx cy points fill fill-rule fill-opacity opacity stroke " +
    "stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray " +
    "clip-path clip-rule mask href gradientUnits gradientTransform offset stop-color stop-opacity " +
    "marker-start marker-mid marker-end markerWidth markerHeight orient refX refY data-text").split(" "));
  const ident = "[A-Za-z_][A-Za-z0-9_.-]*";
  const url = new RegExp("^url\\(#(" + ident + ")\\)$");
  const fragment = new RegExp("^#(" + ident + ")$");

  function inline(xml) {
    const root = new DOMParser().parseFromString(xml, "image/svg+xml").documentElement;
    if (root.localName !== "svg") throw Error("无效 SVG");
    const prefix = "mlkb-svg-" + (++serial) + "-";
    const ids = new Set();
    const refs = [];
    for (const node of [root, ...root.querySelectorAll("*")]) {
      if (node.namespaceURI !== "http://www.w3.org/2000/svg" || !elements.has(node.tagName)) {
        throw Error("禁止图元 " + node.tagName);
      }
      for (const { name, value } of Array.from(node.attributes)) {
        if (name === "xmlns" && node === root && value === node.namespaceURI) continue;
        if (!attributes.has(name)) throw Error("禁止属性 " + name);
        if (name === "id") {
          if (!fragment.test("#" + value) || ids.has(value)) throw Error("无效或重复 ID " + value);
          ids.add(value);
          node.id = prefix + value;
        } else if (name === "href" || url.test(value)) {
          const key = (name === "href" ? fragment : url).exec(value)?.[1];
          if (!key) throw Error("禁止跨文件图元 " + value);
          refs.push(key);
          node.setAttribute(name, value.replace("#", "#" + prefix));
        } else if (name !== "data-text" && /[():;\\/]|url/i.test(value) &&
                   !/^(?:(?:matrix|translate|rotate|scale|skewX|skewY)\([\d., eE+-]+\)\s*)+$/.test(value)) {
          throw Error("禁止嵌套资源 " + value);
        }
      }
    }
    for (const key of refs) if (!ids.has(key)) throw Error("图元不存在 " + key);
    return document.importNode(root, true);
  }
  MLKB.data.register("inline", inline);
})();
