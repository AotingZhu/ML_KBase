# model-elastic-net · Elastic Net · 06-2 交接

## 本轮已完成

- **知识点**：model-elastic-net（Elastic Net）
- **核心问题**：如何同时获得稀疏特征选择与相关特征的稳定收缩？
- **主例**：多个相关特征共同预测 y，比较 Lasso、Ridge 与 Elastic Net 的系数行为。
- **关键符号与条件**：X∈R^{n×p}，y∈R^n，β∈R^p，λ 为总强度，α 为 L1/L2 混合比例。
- **已生成**：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/` 下 objective.tex、mixing.tex、subgradient.tex。
- **尚未生成**：本轮不制作 D～I 正式模块、图片文件、专属交互程序或 `layout.json`。

## 建议阅读顺序

1. `a-two-problems` 说明单一惩罚的两类困难。<br>2. `a-controls` 直观解释 L1 与 L2。<br>3. `b-objective` 对接 `c-objective`。<br>4. `b-sparsity` 对接 `c-mix`、`c-coordinate`。<br>5. `b-practice` 说明缩放与验证选择。

C 可独立阅读，按公式锚点顺序核对符号、维度、取值范围和成立条件。A、B 中涉及公式的位置均已在正文中给出文字解释。

## 逐图说明

本轮未制作图片。06-6 可在 `a-controls` 后制作 L1 菱形、L2 圆形与混合约束示意，标出系数路径与坐标轴交点，但需注明该图是二维几何类比。

## 后续待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从目标函数说明 α=1、α=0 的退化情形，并解释 L1 次梯度。 | `c-objective`、`c-mix`、`c-coordinate` | 边界参数和截距处理明确。 |
| 06-3.2 | 在标准化的两个相关特征主例上复算不同 λ、α 的目标值。 | `a-two-problems`、`c-objective` | 先固定缩放和截距约定。 |
| 06-3.4 | 制作惩罚几何和系数路径可视化。 | `a-controls`、`b-sparsity` | 不把几何边界当作任意维度的完整证明。 |
| 06-4 | 用坐标下降代码比较三种 α 的系数和测试误差。 | `b-practice`、`c-objective` | 训练/测试划分固定，结果可复算。 |
| 06-5 | 比较 Elastic Net、Lasso、Ridge 与未正则化回归。 | `a-two-problems`、`c-mix` | 按稀疏性、相关特征、稳定性和解释范围比较。 |
| 06-6 | 统一 β、λ、α 记号并说明特征标准化。 | A/B/C 全部锚点 | 图文不暗示零系数等于无因果作用。 |
| T18B | 若实现 λ/α 控件，重训并更新系数路径和验证误差。 | `c-objective` | 控件改变后不复用旧系数。 |

06-6 需要将 A、B 连读后的主线与可用的 E 材料统一编排，检查所有公式引用和图文衔接，保留 C 的独立查阅入口。T18B 若实现计算或调参，必须以 C 中的公式和本交接中的主例数值复算结果为核对基准。
