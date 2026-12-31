# ml-model-comparison · 模型比较

## 一、已有成果与教学主线

先用测试准确率 0.91 与 0.90 提出代价问题，再用另一组五折数据看波动。相同数据、指标和调参机会是配对比较的前提。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-question` → A `a-judgment` → B `b-definition` → B `b-protocol` → B `b-uncertainty`

数学基础从 C `c-score` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `formula-score` | `latex/score.tex` | B `b-definition`，仅对可逐样本求均值的评分使用 |
| C `formula-cv-mean` | `latex/cv-mean.tex` | B `b-protocol`，将模型下标与折号分开 |
| C `formula-difference` | `latex/difference.tex` | B `b-uncertainty`，同一样本配对作差 |

## 三、逐图衔接

**《平均略高，是否每折都赢》**（待 06-6 制作）放在 A `a-judgment` 之后。横轴为同一划分的五折，配对标 A 的 0.91、0.90、0.92、0.89、0.90 和 B 的恒定 0.90。读出两胜两平一负。

接到 B `b-definition`，说明为什么要统一比较协议。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.2 | 按折算 A−B，保留差值符号 | A `a-judgment`、C `formula-score`、C `formula-difference`、C `formula-cv-mean` | A 均值 0.904、B 均值 0.900，均差 0.004。不要混入开头测试值或仅据五折宣布显著。将核对结果交给 06-6。 |
| 06-5 | 区分同折差异与总体不确定性 | B `b-uncertainty`、C `formula-score`、C `formula-difference`、C `formula-cv-mean` | 说明同一折内要配对，折间波动不能直接视为独立重复试验的标准误。 |
| 06-6 | 制作并嵌入《平均略高，是否每折都赢》，按第二节穿插公式，保留 C 独立入口 | A `a-judgment` → B `b-definition`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出两胜两平一负。 |
