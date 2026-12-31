# ml-least-squares-loss · 最小二乘损失

## 一、已有成果与教学主线

拟合直线时 e=y−ŷ，1 与 −1 相加抵消，平方后均值为 1。用单条误差翻倍说明大残差影响，再用两组残差检验平均方式。

## 二、建议阅读顺序与公式位置

A `a-residual` → A `a-judge` → B `b-definition` → B `b-mechanism` → B `b-limit`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-prediction` | `latex/prediction.tex` | 含截距预测 |
| B `b-definition` 后 | C `formula-loss` | `latex/loss.tex` | 平方平均 |
| B `b-mechanism` 后 | C `formula-matrix` | `latex/matrix.tex` | 矩阵表示 |

## 三、逐图衔接

**残差的平方**（待制，06-6）。A `a-judge` 后，接 B `b-definition`。并排标 ±1 的等高贡献和 2 的四倍贡献，分别标原单位与平方单位。从单点过渡到全样本平均。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-2 | 待核实，回到本点修正 | `modules/C.json` 的 `c-model`、`c-matrix` | 若 β 含截距则有 p+1 个分量，原文 X 的行仍写成 p 维。请明确添加常数列或将截距单列。 |
| 06-3.1 | 将残差列平方和改写为矩阵范数 | B `b-mechanism`，C `formula-prediction`、C `formula-loss`、C `formula-matrix` | 加入截距时设计矩阵同步补一列 1，(2,0) 的平均损失为 2。 |
| 06-6 | 制作并嵌入《残差的平方》，按上表穿插公式 | A `a-judge` → B `b-definition`，参考 06-3.1 的核对结果 | 标清总和与均值相差 n 倍，切勿多加 1/2。收起 C 后仍能解释图中判断。 |
