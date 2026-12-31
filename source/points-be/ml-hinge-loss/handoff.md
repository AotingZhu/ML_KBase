# ml-hinge-loss · 合页损失

## 一、已有成果与教学主线

标签 y 取 ±1，分数 s 的符号决定分类侧，间隔 m=ys 决定缺口。方向正确也可能有损失，达到 1 后损失为零。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-margin` → A `a-judge` → B `b-definition` → B `b-mechanism` → B `b-limit`

数学基础从 C `c-margin` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `formula-definition` | `latex/definition.tex` | B `b-definition`，由带符号分数计算缺口 |
| C `formula-piecewise` | `latex/piecewise.tex` | B `b-mechanism`，分开边界 0 和折点 1 |
| C `formula-average` | `latex/average.tex` | B `b-mechanism`，分清经验均值与正则项 |

## 三、逐图衔接

**《分对还差多少》**（待 06-6 制作）放在 A `a-judge` 之后。横轴 m、纵轴损失，标 (0,1)、(0.3,0.7)、(1,0)、(1.2,0)、(3,0)。观察过分类边界后仍有一段斜线。

接到 B `b-definition`，用最大值运算解释折线和平台。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-2 | 单点核实零分数的判类约定 | B `b-mechanism`、C `formula-definition`、C `formula-piecewise`、C `formula-average` | `modules/B.json` 将 0≤ys<1 一概列为分对。须把 ys=0 单列为边界或给出平局规则并按规则分别判断两类，损失保持 1。 |
| 06-3.2 | 核对 y=−1、s=−1.5 及 m=0、1 两个边界 | B `b-mechanism`、C `formula-definition`、C `formula-piecewise`、C `formula-average` | 负例间隔 1.5、损失 0，两边界损失依次为 1、0。零分数须单列平局约定，避免默认判对。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《分对还差多少》，按第二节穿插公式，保留 C 独立入口 | A `a-judge` → B `b-definition`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出过分类边界后仍有一段斜线。先核对 06-2 的单点修正结果。 |
