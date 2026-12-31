# ml-hinge-loss · 合页损失

## 一、已有成果与教学主线

用 y=±1、分数 s 和带符号间隔 m=ys 解释为何分对仍有代价。0.3、1.2、3 对应 0.7、0、0。负类例用于检验符号。

## 二、建议阅读顺序与公式位置

A `a-margin` → A `a-judge` → B `b-definition` → B `b-mechanism` → B `b-limit`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-definition` | `latex/definition.tex` | 最大值 |
| B `b-mechanism` 后 | C `formula-piecewise` | `latex/piecewise.tex` | 分段阈值 |
| B `b-mechanism` 后 | C `formula-average` | `latex/average.tex` | 经验平均 |

## 三、逐图衔接

**边界与折点**（待制，06-6）。B `b-definition` 后，接 B `b-mechanism`。横轴 m，纵轴损失，标 (0,1)、(0.3,0.7)、(1,0) 和右侧平台。先分清边界 0 与阈值 1，再讲分类和间隔。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-2 | 单点核实零分归类 | `modules/B.json` 的 B `b-mechanism` | 原文把 0≤ys<1 一并称为分对。ys=0 时需声明平局规则，未约定前只标边界。 |
| 06-3.2 | 核算 m=0、1 及 y=−1、s=−1.5 | B `b-mechanism`，C `formula-definition`、C `formula-piecewise`、C `formula-average` | 损失依次为 1、0、0，边界处损失明确。 |
| 06-6 | 制作并嵌入《边界与折点》，按上表穿插公式 | B `b-definition` → B `b-mechanism`，参考 06-3.2 的核对结果 | 保留折点不可导的说明，将零分归类与损失计算分开。收起 C 后仍能解释图中判断。 |
