# model-bernoulli-naive-bayes · 伯努利朴素贝叶斯 · 06-2 交接

## 本轮已完成

- **知识点**：model-bernoulli-naive-bayes（伯努利朴素贝叶斯）
- **核心问题**：二元词出现信息如何在朴素条件独立假设下合并成分类判断？
- **主例**：用邮件词表中的出现/未出现开关判断垃圾邮件类别。
- **关键符号与条件**：x_j∈{0,1} 为词 j 是否出现，θ_jc=P(x_j=1|y=c)，π_c 为类别先验。
- **已生成**：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/` 下 bernoulli-likelihood.tex、posterior-score.tex、laplace.tex。
- **尚未生成**：本轮不制作 D～I 正式模块、图片文件、专属交互程序或 `layout.json`。

## 建议阅读顺序

1. `a-spam` 说明出现与缺失都提供证据。<br>2. `a-naive` 介绍条件独立假设。<br>3. `b-representation` 对接 `c-likelihood`。<br>4. `b-smoothing` 对接 `c-smoothing`。<br>5. `b-predict` 对接 `c-posterior`。

C 可独立阅读，按公式锚点顺序核对符号、维度、取值范围和成立条件。A、B 中涉及公式的位置均已在正文中给出文字解释。

## 逐图说明

本轮未制作图片。06-6 可在 `a-spam` 后制作二元词向量与两类概率条形图，标出出现项和未出现项分别贡献对数证据。

## 后续待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从 Bayes 公式展开伯努利似然的乘积形式。 | `c-likelihood`、`c-posterior` | 明确条件独立只在给定类别后使用。 |
| 06-3.2 | 用两个词、两类参数复算一次后验分数。 | `c-posterior` | 说明归一化分母在 argmax 中可省略。 |
| 06-3.4 | 设计词出现/缺失贡献的可视化。 | `a-spam`、`b-predict` | 不把 θ 当成词在总体中的独立概率。 |
| 06-4 | 用代码比较 BernoulliNB 与忽略缺失词的错误实现。 | `c-likelihood` | 显示未出现词项确实参与评分。 |
| 06-5 | 比较 BernoulliNB 与 MultinomialNB。 | `b-representation` | 按二元出现与计数特征区分。 |
| 06-6 | 保留平滑参数 α 的定义和类别先验说明。 | A/B/C 全部锚点 | 公式、术语和图例一致。 |
| T18B | 若实现词开关交互，修改 x_j 后重算两类对数分数。 | `c-posterior` | 每次变化可追溯到一个词项。 |

06-6 需要将 A、B 连读后的主线与可用的 E 材料统一编排，检查所有公式引用和图文衔接，保留 C 的独立查阅入口。T18B 若实现计算或调参，必须以 C 中的公式和本交接中的主例数值复算结果为核对基准。
