# ml-loss-function · 损失函数

## 一、已有成果与教学主线

从分类中判错与概率质量的区别，过渡到回归中平方和绝对偏差的取舍。单例 L 产生代价，经验风险 J 取均值，再由 λ 控制复杂度惩罚。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-score` → A `a-judge` → B `b-definition` → B `b-role` → B `b-condition`

数学基础从 C `c-sample` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `formula-sample-loss` | `latex/sample-loss.tex` | B `b-definition`，明确预测与标签的输入顺序 |
| C `formula-empirical-risk` | `latex/empirical-risk.tex` | B `b-definition`，对 n 个样本取均值 |
| C `formula-regularized` | `latex/regularized.tex` | B `b-role`，单列模型惩罚项 |

## 三、逐图衔接

**《代价如何进入训练》**（待 06-6 制作）放在 B `b-definition` 之后。画预测和标签流入单例损失，n 条汇入均值，另一路 λΩ(θ) 只加到总目标。观察惩罚不属于任何单个样本的预测误差。

接到 B `b-role`，解释为什么优化信号及最终评价可能不同。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.2 | 固定样本、模型和损失，只令 λ 从正值变成 0 | B `b-role`、C `formula-sample-loss`、C `formula-empirical-risk`、C `formula-regularized` | 样本均值保持不变，总目标退回经验风险。明确重新训练后参数可能变化，末段回到评价指标。将核对结果交给 06-6。 |
| 06-5 | 区分单样本代价、平均风险和部署指标 | B `b-condition`、C `formula-sample-loss`、C `formula-empirical-risk`、C `formula-regularized` | C 的 (1,3) 与 (1,9) 两组损失均值为 2 与 5，不能据此推算召回率。 |
| 06-6 | 制作并嵌入《代价如何进入训练》，按第二节穿插公式，保留 C 独立入口 | B `b-definition` → B `b-role`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出惩罚不属于任何单个样本的预测误差。 |
