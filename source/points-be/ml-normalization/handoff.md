# ml-normalization · 归一化

## 一、已有成果与教学主线

身高与收入的量纲解释距离偏向，单列 (2,4,6) 展示按训练极值缩放。变换保持顺序，不能消除极端值影响，也不能保证新样本必在区间内。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-scale` → A `a-judgment` → B `b-definition` → B `b-methods` → B `b-leakage`

数学基础从 C `c-minmax` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `formula-minmax` | `latex/minmax.tex` | B `b-methods`，训练极差须非零 |
| C `formula-standard` | `latex/standard.tex` | B `b-methods`，与均值及标准差缩放区分 |
| C `formula-target-range` | `latex/target-range.tex` | B `b-methods`，扩展到目标区间 |

## 三、逐图衔接

**《训练标尺有多长》**（待 06-6 制作）放在 A `a-judgment` 之后。两条数轴对齐 2、4、6 与 0、0.5、1，在 6 的右侧延长虚线并对应到 1 以外。观察新值可能越界。

接到 B `b-definition`，说明训练阶段固定尺度参数的含义。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.2 | 固定训练端点 2、6，核对中点和大于 6 的新值 | B `b-methods`、C `formula-minmax`、C `formula-standard`、C `formula-target-range` | 中点映到 0.5，新值大于 1。不要用新值重算端点，转入标准化时更换标尺。将核对结果交给 06-6。 |
| 06-4 | 用训练端点变换测试值 8 | B `b-leakage`、C `formula-minmax`、C `formula-standard`、C `formula-target-range` | 得到 1.5，训练端点不变，常数列不直接除以零。 |
| 06-6 | 制作并嵌入《训练标尺有多长》，按第二节穿插公式，保留 C 独立入口 | A `a-judgment` → B `b-definition`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出新值可能越界。 |
