# stat-kl-divergence · KL 散度

## 本轮已完成

- ID：`stat-kl-divergence`，名称：KL 散度。
- 核心问题：用 Q 代替 P 时，平均增加多少对数概率代价？
- 主例：P=(0.8,0.2)，Q=(0.5,0.5)，使用自然对数。
- 关键符号：p、q 是同一结果空间上的概率或密度，D_KL(P||Q) 有方向性。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A `a-unequal-surprise` → A `a-direction` → A `a-judgment` → B `b-definition` → B `b-mechanism` → B `b-asymmetry`

C 可独立查阅，文字顺序为 `c-discrete` → `c-formula` → `c-example` → `c-continuous`。在 B `b-definition` 后取 C `c-formulas`（`latex/formulas.tex`）中的对应关系，解释离散方向与权重，连续式参照 C `c-continuous`。

## 逐图说明

**两分布柱状对照**（待制）。06-6 在 A `a-direction` 后嵌入，接 A `a-judgment`。对应标 P=(0.8,0.2)、Q=(0.5,0.5) 和对数比 ln 1.6、ln 0.4。按 P 加权后第二项为负，总和约 0.193。由此检验把常见结果报得过低的影响。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导非负性与等号条件 | B 的 `b-mechanism`，引用 KL 公式 | 说明 Gibbs 不等式的使用条件，明确 P=Q 时取零 |
| 06-3.2 | 核对离散例的数值与对数底 | C 的 `c-example` | 复算约 0.193，并注明自然对数单位 |
| 06-3.4 | 设计 P、Q 柱状图与方向性对照 | A 的 `a-direction`、B 的 `b-asymmetry` | 图中方向和权重清楚，不把 KL 标成对称距离 |
| 06-4 | 用代码计算不同 Q 的散度 | C 的 `c-example` | 输入合法概率向量，输出非负值并处理 q=0 |
| 06-5 | 比较 KL 与 JS 散度、交叉熵 | B 的 `b-asymmetry` | 写清对称化和有限性的差别 |
| 06-6 | 融合公式、柱状图和阅读顺序 | A `a-direction` → A `a-judgment`，C `c-formulas` | 图文衔接自然，保留 C 独立查阅 |
| T18B | 若实现可调分布，联动重算散度 | C 的 `c-formula` | 修改 Q 后结果即时更新且不接受负概率 |
