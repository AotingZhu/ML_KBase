# ml-hyperparameter-tuning · 超参数选择

## 一、已有成果与教学主线

以树深 2 与 20 说明复杂度选择，再以验证损失 0.9 和 1.1 说明选择准则，不强行配对两组例子。候选 λ 固定后拟合 θ，测试集留到最后。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-choice` → A `a-procedure` → B `b-definition` → B `b-split` → B `b-risk`

数学基础从 C `c-notation` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `formula-validation-risk` | `latex/validation-risk.tex` | B `b-definition`，先在训练集拟合再计验证损失 |
| C `formula-argmin` | `latex/argmin.tex` | B `b-definition`，取最小值对应的候选 |
| C `formula-cv` | `latex/cv.tex` | B `b-split`，对同一候选跨折平均 |

## 三、逐图衔接

**《谁能影响选择》**（待 06-6 制作）放在 B `b-definition` 之后。画训练折→拟合 θ、验证折→比较 λ 两条路径，0.9 与 1.1 中圈出前者，测试集只接收选定方案。读出测试结果没有回流。

接到 B `b-split`，展开轮换验证折的机制。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.2 | 固定折划分与指标，核对各候选的 K 折均值及选择方向 | B `b-split`、C `formula-validation-risk`、C `formula-argmin`、C `formula-cv` | 按损失较小者选，返回候选设置。避免把 0.9 写成超参数值或最终测试成绩。将核对结果交给 06-6。 |
| 06-5 | 对照验证选优与反复查看测试集的后果 | B `b-risk`、C `formula-validation-risk`、C `formula-argmin`、C `formula-cv` | C 的 0.82、0.76、0.79 是另一组候选，选第二个，不能用测试结果改选。 |
| 06-6 | 制作并嵌入《谁能影响选择》，按第二节穿插公式，保留 C 独立入口 | B `b-definition` → B `b-split`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出测试结果没有回流。 |
