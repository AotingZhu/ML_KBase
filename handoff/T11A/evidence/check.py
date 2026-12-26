"""Controlled DOM checks using Python Playwright and offline Chromium."""
import json
import shutil
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
SAMPLE = ROOT / "build/controlled/package"


def boot(page, instrument=False):
    # Exercise real compiled registrations in memory. This does not test file:// or boot.js.
    page.goto("about:blank")
    page.set_content('<html lang="zh-CN"><body><div id="host"></div></body></html>')
    page.add_style_tag(path=ROOT / "runtime/assets/css/detail.css")
    page.evaluate("""() => {
      function registry() {
        const entries = new Map();
        return {get: key => entries.get(key), register: (key, value) => entries.set(key, value)};
      }
      window.MLKB = {
        data:registry(), features:registry(), points:registry(),
        define: groups => window.groups = groups,
        fragment: {
          encode: parts => "#" + parts.map(encodeURIComponent).join("/"),
          decode: hash => hash.slice(1).split("/").map(decodeURIComponent)
        }
      };
    }""")
    page.add_script_tag(path=SAMPLE / "assets/js/manifest.js")
    for stage, entries in page.evaluate("groups"):
        for entry in entries:
            if stage == "points" and instrument:
                page.evaluate("""() => {
                  window.calls = [];
                  window.pending = [];
                  MLKB.points.register("test-a", {
                    compute(values) {
                      calls.push(values);
                      const result = Object.values(values).join("/");
                      const response = {result, state: {frame: result}};
                      if (window.hold) return new Promise((ok, fail) =>
                        pending.push({ok: () => ok(response), fail}));
                      return response;
                    },
                    demo() { throw Error("must not run"); }
                  });
                }""")
            else:
                page.add_script_tag(path=SAMPLE / entry["src"])
    for script in ["detail.js", "parameters.js"]:
        page.add_script_tag(path=ROOT / "runtime/assets/js" / script)
    page.evaluate("""() => {
      window.detail = MLKB.features.get("detail");
      window.params = MLKB.features.get("parameters");
      window.openPoint = id => {
        window.view = detail.mount(host, id);
        window.panel = params.mount(view);
      };
    }""")


def verify(page):
    js = page.evaluate
    boot(page)
    routes = js('MLKB.data.get("catalog").positions.filter(p => p.targetId === "test-a")')
    assert [p["dimension"] for p in routes] == ["flow", "model"]
    for route in routes:
        js("id => openPoint(id)", route["targetId"])
        assert js("panel.read().applied.result") == 4
        page.locator('[name=x]').fill("3")
        assert js("panel.read().applied.result") == 9
        assert page.locator('[data-slot=parameters] output').is_visible()
        assert js("view.slots.dynamic.childElementCount") == 0
        print("E-001", route["dimension"], "test-a 2→4, 3→9")
    js('openPoint("test-b")')
    assert js("panel === undefined && !view.slots.parameters")
    print("E-001 test-b 无参数插槽，无挂接")

    boot(page, instrument=True)
    source = json.loads((ROOT / "build/fixtures/source/points/test-a/coverage.json").read_text())
    js("""source => {
      window.def = MLKB.data.get("parameters")[0];
      window.row = MLKB.data.get("requirements")[0];
      window.setup = (level, defs, joint=false, presets=[], facts={}) => {
        const input = structuredClone(source);
        Object.assign(input.items.D, {sourceUnclear:true});
        Object.assign(input.items.E, {visualRelation:true});
        Object.assign(input.items.F, {reproducible:true,codeHelps:true});
        Object.assign(input.items.G, {clearScenario:true,independentValue:true});
        Object.assign(input.items.H, {confusable:true,similar:false,alternative:false});
        Object.assign(input.items.I, {motivation:true,limits:false,improvement:false});
        for (const [key,value] of Object.entries({
          joint, numeric:defs.some(d => !d.options), representative:!!presets.length,
          explanationInsufficient:true, ...facts
        })) input.facts[key] = {value,basis:"受控核验 " + key};
        const audit = [{id:source.id}];
        const report = MLKB.data.get("coverage")({audit,finalLevel:()=>level}, [input]);
        if (!report.ready) throw Error(report.audit[0].gaps);
        Object.assign(row,report.resolve(source.id));
        MLKB.data.get("grades").find(g => g.id === source.id).finalLevel = level;
        Object.assign(def, {parameters:defs,presets});
        openPoint(source.id);
      };
      window.events = [];
      host.addEventListener("parameterchange", e => events.push(e.detail));
    }""", source)
    for fact in ["adjustable", "observable", "explanationInsufficient"]:
        js("key => setup('一般', [], false, [], {[key]:false})", fact)
        assert js("panel === undefined && !view.slots.parameters && !calls.length")
        print("E-002 一般", fact, "false 无控件，调用 0")
    js("""setup('一般', [{id:'mode',options:['甲','乙'],default:'甲'}])""")
    assert not page.locator("input").count()
    assert page.locator("fieldset button").count() == 1
    page.locator("select").select_option("乙")
    assert js("panel.read().applied.result") == "乙"
    page.locator("fieldset button").click()
    assert js("panel.read().applied.result") == "甲"
    print("E-002 一般 单选 甲→乙→甲，无数值、联合及预设")

    js("""() => {
      window.n = {id:"x",min:"-0.35",max:"0.35",precision:2,step:"0.10",default:"-0.05"};
      window.m = {id:"y",min:0,max:10,precision:0,default:2};
      window.preset = {label:"组合一",values:{x:"0.25",y:7}};
      setup("重要",[n,m],true,[preset]);
    }""")
    x = page.locator("[name=x]")
    y = page.locator("[name=y]")
    output = page.locator("fieldset output")

    def record(code, result):
        snap = js("panel.read()")
        applied = snap["applied"]
        assert applied["result"] == result and applied["state"]["frame"] == result
        assert js("events.at(-1)") == applied and output.text_content().endswith("结果：" + result)
        print(code, "raw", snap["raw"], "applied", applied["values"], "result", result,
              "calls", js("calls.length"), "events", js("events.length"))
        return applied

    initial = record("E-003", "-0.05/2")
    for value in ["-0.35", "0.35", "0.15"]:
        x.fill(value)
        record("E-003", value + "/2")
    y.fill("9")
    record("E-003", "0.15/9")
    before = js("calls.length")
    page.get_by_text("组合一", exact=True).click()
    last = record("E-003", "0.25/7")
    assert js("calls.length") == before + 1
    before = js("[calls.length,events.length]")
    for bad in ["", " ", "abc", "1e-1", "0.", "0.250", "0.45", "-0.45", "0.26"]:
        x.fill(bad)
        assert x.input_value() == bad and x.get_attribute("aria-invalid") == "true"
        assert record("E-004", "0.25/7") == last
    y.fill("4")
    assert record("E-004", "0.25/7") == last
    assert js("[calls.length,events.length]") == before
    page.get_by_text("恢复默认参数", exact=True).click()
    assert record("E-003 复位", "-0.05/2") == initial
    assert js("panel.read().raw") == initial["values"]

    js("window.hold = true")
    x.fill("0.05")
    x.fill("0.15")
    js("pending[1].ok()")
    latest = record("E-005 新", "0.15/2")
    js("pending[0].ok()")
    assert record("E-005 旧晚到", "0.15/2") == latest
    x.fill("0.25")
    x.fill("")
    js("pending[2].ok()")
    assert record("E-005 无效后晚到", "0.15/2") == latest
    x.fill("0.35")
    js("pending[3].fail()")
    assert record("E-005 计算失败", "0.15/2") == latest
    y.fill("3")
    js("panel.destroy(); pending[4].ok()")
    assert js("panel.read().applied") == latest and not output.count()
    print("E-005 卸载后晚到无提交")
    js("""() => {
      window.hold = false;
      setup("核心", [{id:"z",min:"9007199254740992.00",max:"9007199254740992.06",
        precision:2,step:"0.03",default:"9007199254740992.00"}]);
    }""")
    z = page.locator("[name=z]")
    z.fill("9007199254740992.03")
    record("E-006", "9007199254740992.03")
    before = js("calls.length")
    z.fill("9007199254740992.04")
    record("E-006", "9007199254740992.03")
    assert js("calls.length") == before
    js("setup('核心',[m])")
    page.locator("[name=y]").fill("0")
    record("E-006 零边界", "0")
    before = js("calls.length")
    for expression in [
        "setup('核心',[{...n,default:'0.00'}])",
        "setup('核心',[n,m],true,[{...preset,values:{x:'0.25'}}])",
        "setup('核心',[n,n])",
        "setup('核心',[n],true)",
        "setup('核心',[{...m,step:0}])",
        "setup('核心',[{...m,min:[0]}])",
        "def.id='other'; params.mount(view)",
        "def.id='test-a'; MLKB.points.register('test-a',{demo(){}}); params.mount(view)",
    ]:
        error = js("() => {try {" + expression + "} catch(e) {return e.message}}")
        assert error and js("calls.length") == before
        print("E-007 拒绝", error)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    print("Linux Chromium", browser.version, "offline in-memory DOM (file:// 未核实)")
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: None if req.url.startswith("file:") else errors.append(req.url))
    verify(page)
    assert not errors, errors
    browser.close()
    print("E-008 非本地请求 0，页面错误 0。受控检查通过。")
