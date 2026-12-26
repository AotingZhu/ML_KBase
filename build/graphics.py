"""制作端本地数学排版和 SVG 结构解析。输入输出均为 UTF-8 JSON。"""
import json
import os
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

import fitz


# 只接收数学片段。禁止文件、宏定义、动态控制序列、特殊输出和文档指令。
COMMANDS = set("""
frac dfrac tfrac sqrt sum prod int iint iiint oint lim min max sup inf arg
sin cos tan log ln exp det dim gcd mod bmod pmod binom partial nabla infty
alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa
lambda mu nu xi pi varpi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega
Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega
left right big Big bigg Bigg langle rangle lvert rvert lVert rVert vert Vert
lfloor rfloor lceil rceil mathbb mathcal mathrm mathbf mathit mathsf mathfrak
boldsymbol text operatorname overline underline hat bar vec tilde widehat widetilde
dot ddot underbrace overbrace displaystyle textstyle scriptstyle substack
cdot times div pm mp circ ast star otimes oplus cap cup setminus in notin subset
subseteq supset supseteq emptyset forall exists neg land lor le ge leq geq neq
ne approx equiv sim simeq propto perp mid parallel to mapsto rightarrow leftarrow
Rightarrow Leftrightarrow implies iff ldots cdots vdots ddots dots quad qquad
top bot prime ell Re Im colon limits nolimits
""".split())


def formula(source):
    body = source.strip()
    for left, right in [(r"\[", r"\]"), (r"\(", r"\)"), ("$$", "$$"), ("$", "$")]:
        if body.startswith(left) and body.endswith(right):
            body = body[len(left):-len(right)].strip()
            break
    rest = re.sub(r"\\(?:begin|end)\{(?:aligned|[pbvV]?matrix|cases|gathered)\}", "", body)
    rest = re.sub(r"\\[\\{} ,:;!|_%#$&]", "", rest)
    unknown = set(re.findall(r"\\([a-zA-Z]+)", rest)) - COMMANDS
    if unknown or "^^" in body or re.search(r"[\\%#$\x00-\x08]", re.sub(r"\\[a-zA-Z]+", "", rest)):
        raise ValueError(f"非法数学片段或不支持的命令 {sorted(unknown)}")
    doc = (r"\documentclass[border=1pt]{standalone}\usepackage{amsmath,amssymb}"
           r"\begin{document}$\displaystyle " + body + r"$\end{document}")
    with tempfile.TemporaryDirectory() as directory:
        Path(directory, "eq.tex").write_text(doc, encoding="utf-8")
        result = subprocess.run(
            ["pdflatex", "-no-shell-escape", "-halt-on-error", "-interaction=nonstopmode", "eq.tex"],
            cwd=directory, env=dict(os.environ, openin_any="p", openout_any="p"),
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=15)
        if result.returncode or b"Missing character:" in result.stdout:
            raise ValueError(result.stdout.decode(errors="replace")[-600:])
        with fitz.open(Path(directory, "eq.pdf")) as pdf:
            if len(pdf) != 1 or pdf[0].get_links() or pdf[0].get_images():
                raise ValueError("公式须为单幅无外部对象的矢量图")
            return pdf[0].get_svg_image(text_as_path=True)


def parse(xml):
    if "<!" in xml or "<?" in xml:
        raise ValueError("禁止 SVG 声明、实体或处理指令")
    root = ET.fromstring(xml)
    for node in root.iter():
        node.tag = node.tag.removeprefix("{http://www.w3.org/2000/svg}")
        link = node.attrib.pop("{http://www.w3.org/1999/xlink}href", None)
        if link is not None:
            if "href" in node.attrib:
                raise ValueError("重复 href")
            node.set("href", link)
        if (node.text or "").strip() or (node.tail or "").strip():
            raise ValueError("图形只允许路径和几何元素")
    root.set("xmlns", "http://www.w3.org/2000/svg")
    return ET.tostring(root, encoding="unicode")


if __name__ == "__main__":
    for job in json.load(sys.stdin):
        try:
            xml = formula(job["source"]) if job["math"] else job["source"]
            print(json.dumps(parse(xml)))
        except Exception as error:
            sys.exit(f'{job["owner"]}: {error}')
