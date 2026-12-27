"""从仓库根目录执行。在临时受控包上优先验证 file URL，策略拦截时记录回放边界。"""
import json
import re
import shutil
import tempfile
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import Error

from playwright.sync_api import sync_playwright, expect

A, B, C, D, E, F, X = ids = ["test-" + ch for ch in "abcdefx"]
links = [(A, B), (B, C), (B, D), (C, E), (D, E), (E, F), (C, D)]
kinds = ["dimension", "references", "prerequisite", "advancement"]


def prepare(root):
    shutil.copytree("build/controlled/package", root)
    assets = root / "assets"
    features = ["copy", "detail", "navigation", "graphs", "paths", "graph-view"]
    for asset in [*["js/" + f + ".js" for f in features], "data/identity.js",
                  "data/detail-protocol.js", "css/detail.css", "css/navigation.css", "css/graph-view.css"]:
        shutil.copy(Path("runtime/assets") / asset, assets / asset)

    def read(key):
        script = (assets / "data" / (key + ".js")).read_text()
        return json.loads(json.loads(re.search(r'JSON.parse\((.*)\),', script)[1]))

    def write(key, value):
        (assets / "data" / (key + ".js")).write_text(
            f'MLKB.data.register("{key}", {json.dumps(value, ensure_ascii=False)});')

    catalog, details, grades = read("catalog"), read("details"), read("grades")
    for i, id_ in enumerate(ids[2:]):
        catalog["points"].append(dict(catalog["points"][1], id=id_, name=id_, detailId=id_))
        details.append(dict(details[1], pointId=id_, detailId=id_))
        grades.append(dict(id=id_, finalLevel=["重要", "一般", "核心"][i % 3]))
    catalog["positions"] = [dict(dimension=dim, branch=id_, targetId=id_, order=i,
                                 role="primary" if dim == "flow" else "reference")
                            for dim in ["flow", "model"] for i, id_ in enumerate(ids)]
    write("catalog", catalog)
    write("details", details)
    write("grades", grades)
    edges = [dict(fromId=a, toId=b, type=t, sources=[dict(index=i, derived=False,
                                                          basis="受控菱形", reason="方向测试")])
             for i, (u, v) in enumerate(links)
             for a, b, t in [(u, v, "REQ-058"), (v, u, "REQ-059")]]
    write("edges", edges)
    manifest = assets / "js/manifest.js"
    script = re.sub(r'\["features",\[.*?\]\]', json.dumps(["features", [
        dict(id=f, src="assets/js/" + f + ".js") for f in features]]), manifest.read_text())
    manifest.write_text(script[:script.index("    const start =")] + """
    const main = document.querySelector("main");
    const nav = document.createElement("div");
    main.append(nav);
    MLKB.features.get("navigation").mount(nav, initial);
    const g = MLKB.features.get("graphs").build(MLKB.data.get("locations"), MLKB.data.get("edges"));
    for (const full of [g.dimension("flow"), g.references(), g.prerequisite("test-a"),
                        g.advancement("test-f"), g.dimension("model")]) {
      MLKB.features.get("graph-view").mount(main, full);
    }
  }
});
""")
    index = root / "index.html"
    css = "".join(f'<link rel="stylesheet" href="assets/css/{f}.css">' for f in
                  ["detail", "navigation", "graph-view"])
    index.write_text(index.read_text().replace("</head>", css + "</head>"))
    return {p["id"]: p["name"] for p in catalog["points"]}, {g["id"]: g["finalLevel"] for g in grades}


def check(page, section, kind, names, grades, context):
    label = section.get_by_label
    btn = lambda s: section.get_by_role("button", name=s, exact=True)
    nodes = section.locator("svg a")
    shown = lambda: nodes.evaluate_all("xs => xs.map(x=>x.dataset.pointId)")
    layer = section.locator(":scope > svg > g")
    state = lambda: layer.evaluate("g => [g.getAttribute('transform'), g.innerHTML]")
    initial, initial_ids = state(), shown()
    ref, chain = kind == "references", kind in kinds[2:]
    reverse = kind == "advancement"
    expected_initial = [F, E] if reverse else [A, B]
    assert set(initial_ids) == set(expected_initial if chain else ids)
    # 真实共享详情和浏览器新页签。进阶图的 A 在深层，先搜索定位。
    label("搜索知识点").fill(A)
    anchor = section.locator(f'svg a[data-point-id="{A}"]').first
    expect(anchor).to_have_attribute("href", "#detail/test-a")
    origin = page.url
    for modifiers, mouse in [(["Control"], "left"), ([], "middle")]:
        with context.expect_page() as opened:
            anchor.click(modifiers=modifiers, button=mouse)
        tab = opened.value
        tab.wait_for_load_state()
        if tab.url == "chrome-error://chromewebdata/" or not tab.locator(".mlkb-graph").count():
            session = context.new_cdp_session(tab)
            frame = session.send("Page.getFrameTree")["frameTree"]["frame"]
            assert frame.get("unreachableUrl") == origin.split("#")[0] + "#detail/test-a", frame
            tab.goto(frame["unreachableUrl"])
            print(kind, mouse, "新页签核对首个目标后回放")
        expect(tab.locator(".mlkb-detail[data-point-id=test-a]")).to_be_visible()
        assert page.url == origin and "?visit=" not in tab.url
        tab.close()
    anchor.click()
    expect(page.locator(".mlkb-detail[data-point-id=test-a]")).to_be_visible()
    page.go_back()
    btn("恢复初始视图").click()
    # 缩放和平移均须可观察，节点、边、坐标保持。
    btn("放大").click()
    zoomed = state()
    canvas = section.locator(":scope > svg")
    canvas.scroll_into_view_if_needed()
    rect = canvas.bounding_box()
    x, y = rect["x"] + rect["width"] * .5, rect["y"] + rect["height"] - 8
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x+29, y-14)
    page.mouse.up()
    assert initial[0] != zoomed[0] != state()[0] and state()[1] == initial[1]
    btn("缩小").click()
    target = D
    if chain:
        root, split, join, tail = (F, E, B, A) if reverse else (A, B, E, F)
        def branch(u, v):
            return label(names[u] + " → " + names[v], exact=True)
        for u, v in [(split, C), (split, D), (C, join), (D, join), (join, tail)]:
            branch(u, v).check()
        assert set(shown()) == set(ids[:-1])
        branch(C, join).uncheck()
        assert tail in shown() and join in shown()
        branch(D, join).uncheck()
        assert join not in shown()
        branch(split, D).uncheck()
    else:
        for dim in (["流程", "模型"] if ref else [dimensions[kind]]):
            label(dim + " · " + target, exact=True).uncheck()
            assert label(dim + " · " + C, exact=True).is_checked()
            if ref and dim == "流程":
                assert shown().count(target) == 1
    assert target not in shown()
    label("搜索知识点").fill(target)
    assert target in shown() and "分支收起" in section.locator(":scope > output").inner_text()
    label("搜索知识点").fill("不存在的关键词")
    expect(section.get_by_text("未找到匹配内容", exact=True)).to_be_visible()
    assert target not in shown()
    print(kind, "AC-149", section.locator("div output").first.inner_text())
    label("搜索知识点").fill("")
    records = {}
    if not ref:
        start, end = (E, B) if reverse else (B, E)
        def query(u, v):
            label("起点").select_option(u)
            label("终点").select_option(v)
            btn("查询路径").click()
        output = section.locator("fieldset output").first
        def all_paths():
            query(start, end)
            expect(btn("查看下一条")).to_be_enabled()
            first = output.inner_text()
            assert names[C] in first and first.endswith("（2 段）")
            assert {start, C, end} <= set(shown())
            assert layer.locator('g[stroke="#a63e13"]').count() >= 2
            rows = [first]
            while btn("查看下一条").is_enabled():
                btn("查看下一条").click()
                expect(section.locator("fieldset output").last).not_to_have_text("查询中…")
                item = output.inner_text()
                if btn("查看下一条").is_enabled():
                    assert item not in rows
                    rows.append(item)
            assert any(row.endswith("（3 段）") for row in rows)
            assert sum(row.endswith("（2 段）") for row in rows) >= 2
            return rows
        btn("恢复初始视图").click()
        records["initial_paths"] = all_paths()
        if chain:
            assert any(names[D] in row for row in records["initial_paths"][1:])
        btn("恢复初始视图").click()
        if not chain:
            label(dimensions[kind] + " · " + C, exact=True).uncheck()
        for lev in ["核心", "重要", "一般"]:
            label("重要等级").select_option(lev)
            expected = set(initial_ids) if chain else set(initial_ids) - {C}
            assert set(shown()) == {i for i in expected if grades[i] == lev}
        records["filtered_paths"] = all_paths()
        assert records["filtered_paths"] == records["initial_paths"]
        expect(section.locator(":scope > output")).to_contain_text("临时展示")
        query(end, start)
        if chain:
            expect(section.get_by_text("无有效路径", exact=True)).to_be_visible()
        else:
            expect(btn("查看下一条")).to_be_enabled()
            query(B, X)
            expect(section.get_by_text("无有效路径", exact=True)).to_be_visible()
    else:
        assert label("重要等级").count() == label("起点").count() == 0
    label("搜索知识点").fill(target)
    print(kind, "恢复前", shown(), state()[0], records)
    btn("恢复初始视图").click()
    assert state() == initial and shown() == initial_ids
    assert label("搜索知识点").input_value() == "" and label("定位结果").is_disabled()
    if not ref:
        assert all(label(s).input_value() == "" for s in ["起点", "终点", "重要等级"])
        assert not output.inner_text() and btn("查看下一条").is_disabled()
    print(kind, "恢复后", shown(), state()[0], "SVG 全部节点、边和坐标与初始相同；普通/Ctrl/中键通过")


dimensions = {"dimension": "流程", "model": "模型"}
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    root = Path(tmp) / "受控 包"
    names, grades = prepare(root)
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    context = browser.new_context(offline=True)
    page = context.new_page()
    errors = []
    context.on("weberror", lambda error: errors.append(str(error.error)))
    print("Linux Chromium", browser.version)
    try:
        page.goto((root / "index.html").as_uri())
        print("offline file://")
    except Error as error:
        if "ERR_BLOCKED_BY_ADMINISTRATOR" not in str(error):
            raise
        print("file:// 被环境策略拦截，使用断网拦截回放临时包；无服务器")
        def replay(route):
            url = urlsplit(route.request.url)
            path = (root / url.path.lstrip("/")).resolve()
            if url.hostname == "mlkb.invalid" and path.is_relative_to(root) and path.is_file():
                route.fulfill(path=path)
            else:
                route.abort()
        context.route("**/*", replay)
        page.goto("https://mlkb.invalid/index.html")
    expect(page.locator("[role=status]").first).to_have_attribute("data-state", "ready")
    for i, kind in enumerate(kinds + ["model"]):
        check(page, page.locator(".mlkb-graph").nth(i), kind, names, grades, context)
    assert not errors, errors
    print("全部断言通过")
    browser.close()
