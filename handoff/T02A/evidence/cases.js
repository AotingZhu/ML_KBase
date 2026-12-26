(() => {
  "use strict";
  const samples = {
    copyCode: "  # 路径  \nif ready:\n\tpath = r\"a\\b\"  \n\n\t    # end\n",
    copyLatex: " \\begin{aligned}\n\tx &= \\frac{α}{2} \\\\  \n\n  y &= x^2\n\\end{aligned}\n"
  };
  const status = document.querySelector('[role="status"]');
  const target = document.querySelector("textarea");
  const actual = document.querySelector("#actual");
  let expected;
  // 仅替代入口的注册槽，直接加载待验脚本。
  window.MLKB = { features: { register(id, api) {
    if (id !== "copy") throw Error(id);
    for (const [method, raw] of Object.entries(samples)) {
      document.getElementById(method).onclick = async () => {
        expected = raw;
        target.value = actual.textContent = status.textContent = "";
        document.querySelector("#expected").textContent = JSON.stringify(raw);
        const result = await api[method](raw);
        status.textContent = JSON.stringify(result);
      };
    }
  } } };
  target.onpaste = event => {
    const text = event.clipboardData.getData("text/plain");
    actual.textContent = (text === expected ? "一致 " : "差异 ") + JSON.stringify(text);
  };
})();
