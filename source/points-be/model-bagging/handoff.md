# model-bagging · Bagging · 06-2 交接

## 本轮已完成

- **知识点**：model-bagging（Bagging）
- **核心问题**：如何把对数据扰动敏感的基学习器组合得更稳定？
- **主例**：对同一训练集反复 bootstrap 重采样，训练多棵树并平均其预测。
- **关键符号与条件**：B 为基学习器数，f_b 为第 b 个输出，n 为样本量，ρ 表示误差相关性。
- **已生成**：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/` 下 ensemble-mean.tex、bootstrap.tex、vote-variance.tex。
- **尚未生成**：本轮不制作 D～I 正式模块、图片文件、专属交互程序或 `layout.json`。

## 建议阅读顺序

1. `a-forests` 说明平均多棵树的直觉。<br>2. `a-independent` 区分并行与顺序。<br>3. `b-bootstrap` 对接 `c-bootstrap`。<br>4. `b-variance` 对接 `c-ensemble`、`c-vote`。<br>5. `b-oob` 说明未装袋样本的用途与边界。

C 可独立阅读，按公式锚点顺序核对符号、维度、取值范围和成立条件。A、B 中涉及公式的位置均已在正文中给出文字解释。

## 逐图说明

本轮未制作图片。06-6 可在 `b-bootstrap` 后制作 bootstrap 样本覆盖示意，显示不同基学习器的数据差异，并在 `b-variance` 后连接平均稳定性的解释。

## 后续待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导独立误差平均的方差下降，并补充相关误差项。 | `c-vote` | 说明 ρ=0 与 ρ>0 的差别。 |
| 06-3.2 | 复算 n=100 时未被 bootstrap 抽中的比例近似 0.368。 | `c-bootstrap` | 明确这是期望比例近似，不是每次固定值。 |
| 06-3.4 | 设计样本覆盖矩阵和预测平均图。 | `b-bootstrap`、`c-ensemble` | 图中每棵树的样本来源可辨认。 |
| 06-4 | 用代码比较单树与 Bagging 的验证误差。 | `b-variance` | 保持基学习器和数据划分可比。 |
| 06-5 | 比较 Bagging、随机森林与 Boosting。 | `a-independent`、`b-bootstrap` | 区分随机特征、并行采样和顺序加法。 |
| 06-6 | 统一“树数 B”和“样本量 n”的符号，避免 OOB 被称作外部测试集。 | A/B/C 全部锚点 | 图文术语一致。 |
| T18B | 若实现树数调节，更新平均预测和 OOB 误差。 | `c-ensemble`、`b-oob` | 增加树数不会改变 bootstrap 定义。 |

06-6 需要将 A、B 连读后的主线与可用的 E 材料统一编排，检查所有公式引用和图文衔接，保留 C 的独立查阅入口。T18B 若实现计算或调参，必须以 C 中的公式和本交接中的主例数值复算结果为核对基准。
