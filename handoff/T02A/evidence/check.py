"""受控浏览器自检。使用制作端 Playwright 和系统 Chromium。"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

cases = {
    "native": ("writeText", True, None),
    "missing": ("execCommand", True, "unavailable"),
    "throw": ("execCommand", True, "sync-error"),
    "active": ("execCommand", True, "rejected"),
    "expired": ("writeText", False, "rejected"),
    "both": ("execCommand", False, "sync-error"),
    "exception": ("execCommand", False, "unavailable"),
}
setup = """
mode => {
  const define = (key,value) => Object.defineProperty(navigator,key,{value});
  if (['missing','exception'].includes(mode)) define('clipboard', undefined);
  if (['throw','both'].includes(mode)) define('clipboard',{writeText(){throw Error()}});
  if (['active','expired'].includes(mode)) {
    define('clipboard',{writeText:()=>Promise.reject(Error())});
    define('userActivation',{isActive:mode==='active'});
  }
  const command = document.execCommand.bind(document);
  window.calls = 0;
  document.execCommand = op => {
    ++calls;
    if (mode==='exception') throw Error();
    return mode==='both' ? false : command(op);
  };
  document.body.style.height='200vh';
  window.scrollTo(0,60);
  const node=document.querySelector('h1').firstChild;
  getSelection().setBaseAndExtent(node,4,node,1);
}
"""
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium")
    print(json.dumps({"Linux Chromium": browser.version, "offline": True}))
    for mode, (path, ok, reason) in cases.items():
        for button in ("copyCode", "copyLatex"):
            page = browser.new_page(offline=True)
            page.set_default_timeout(3000)
            root = Path(__file__).resolve().parents[3]
            origin = "https://test.invalid/"
            page.route(origin + "**", lambda route: route.fulfill(
                path=root / route.request.url.removeprefix(origin)))
            page.goto(origin + "handoff/T02A/evidence/cases.html")
            page.evaluate(setup, mode)
            page.click("#" + button)
            page.wait_for_function("document.querySelector('[role=status]').textContent")
            result = json.loads(page.inner_text("[role=status]"))
            assert (result["path"], result["ok"], result.get("reason")) == (path, ok, reason), result
            state = page.evaluate("""() => [document.activeElement.id,scrollY,
                document.querySelectorAll('textarea').length,calls,
                getSelection().anchorOffset,getSelection().focusOffset]""")
            print(json.dumps([mode, button, result, state]), flush=True)
            assert state == [button, 60, 1, int(path == "execCommand"), 4, 1]
            if ok:
                page.focus("textarea")
                page.keyboard.press("Control+v")
                page.wait_for_function("document.querySelector('#actual').textContent")
                raw = page.text_content("#expected")
                pasted = page.text_content("#actual")
                print(raw, pasted)
                assert pasted == "一致 " + raw
            page.close()
    browser.close()
