# stat-mle · 最大似然估计

## 本轮已完成

- ID：`stat-mle`，名称：最大似然估计。
- 核心问题：如何从已观测样本中选出最能解释数据的参数？
- 主例：Bernoulli n=10、x=7，MLE=0.7。
- 关键符号：x 为成功次数，n 为样本数，θ∈Θ 为参数。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A `a-best-parameter` → A `a-frequency` → A `a-judgment` → B `b-definition` → B `b-log` → B `b-bernoulli` → B `b-properties`

C 可独立查阅，文字顺序为 `c-definition` → `c-formula` → `c-bernoulli` → `c-example`。在 B `b-log` 后取 C `c-formulas`（`latex/formulas.tex`）中的对应关系，解释对数等价与伯努利解。

## 逐图说明

**对数似然的峰**（待制）。06-6 在 A `a-frequency` 后嵌入，接 A `a-judgment`。固定 n=10、x=7，横轴 θ∈(0,1)，纵轴对数似然，标 0.7 和两侧下降趋势。由有限样本的峰转向估计误差。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 完整推导 Bernoulli MLE 并检查边界 | B 的 `b-bernoulli` | 说明 0<x<n 与 x=0、n 的不同 |
| 06-3.2 | 复算 n=10、x=7 | C 的 `c-example` | 得到 0.7，并核对曲线峰值 |
| 06-3.4 | 制作似然峰值图 | A 的 `a-frequency` | 峰值、参数轴和数据条件一致 |
| 06-4 | 用代码实现通用 MLE 优化 | C 的 `c-formula` | 支持数值稳定的对数似然 |
| 06-5 | 比较 MLE 与 MAP、矩估计 | B 的 `b-properties` | 说明模型和先验条件 |
| 06-6 | 融合曲线、公式和误读提醒 | A `a-frequency` → A `a-judgment`，C `c-formulas` | 区分估计值与参数命题概率 |
| T18B | 支持样本数和成功次数调节 | C 的 `c-bernoulli` | 约束 0≤x≤n，实时更新估计 |
