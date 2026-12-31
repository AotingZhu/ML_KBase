# ml-least-squares-loss · 最小二乘损失

## 一、已有成果与教学主线

直线拟合中残差 y−ŷ 有正有负，平方避免抵消并放大大偏差。由单样本进入含截距的线性回归，末段讨论异常点与异方差。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-residual` → A `a-judge` → B `b-definition` → B `b-mechanism` → B `b-limit`

数学基础从 C `c-model` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `formula-prediction` | `latex/prediction.tex` | B `b-definition`，由特征产生预测 |
| C `formula-loss` | `latex/loss.tex` | B `b-definition`，平均平方后最小化 |
| C `formula-matrix` | `latex/matrix.tex` | B `b-definition`，展开时说明截距并入设计矩阵 |

## 三、逐图衔接

**《误差能抵消吗》**（待 06-6 制作）放在 A `a-judge` 之后。画拟合线上下各一条带符号残差 +1、−1，旁列两个单位正方形，再对照边长 2 的面积 4。观察相加为零仍有损失。

接到 B `b-definition`，从面积合计转到按样本取平均。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-2 | 单点核实截距列和普通最小二乘的似然条件 | B `b-mechanism`、C `formula-prediction`、C `formula-loss`、C `formula-matrix` | `modules/C.json` 的 C `c-matrix` 需明确含截距的 X 扩为 n×(p+1)，与 β 匹配。`modules/B.json` 的 B `b-mechanism` 需说明独立同方差高斯误差等充分条件。 |
| 06-3.2 | 对两个残差分别计算和、平方和、均方 | B `b-definition`、C `formula-prediction`、C `formula-loss`、C `formula-matrix` | 依次为 0、2、1，图中面积总和与均值分开。接到异常点段时说明大偏差影响。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《误差能抵消吗》，按第二节穿插公式，保留 C 独立入口 | A `a-judge` → B `b-definition`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出相加为零仍有损失。先核对 06-2 的单点修正结果。 |
