## 本轮已完成

- ID：`stat-kl-divergence`，名称：KL 散度。
- 核心问题：用 Q 代替 P 时，平均增加多少对数概率代价？
- 主例：P=(0.8,0.2)，Q=(0.5,0.5)，使用自然对数。
- 关键符号：p、q 是同一结果空间上的概率或密度，D_KL(P||Q) 有方向性。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

1. 先读 A 的 `a-unequal-surprise` 和 `a-direction`，建立“加权账单”直觉。
2. 接着读 B 的 `b-definition`、`b-mechanism`，再读 `b-asymmetry`。
3. 需要公式时引用 C 的 `c-formula` 和 `latex/formulas.tex`，最后用 `c-example` 核对数值。
4. C 的 `c-continuous` 独立说明连续分布中的积分形式。

## 逐图说明

本轮正文可独立理解，未强制配图。06-6 可在 A 的 `a-direction` 后补一张两分布柱状对照图，显示 P、Q 的概率和每个结果的对数比，读者应看到常见结果对总账单贡献更大。图后接 B 的 `b-definition`。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导非负性与等号条件 | B 的 `b-mechanism`，引用 KL 公式 | 说明 Gibbs 不等式的使用条件，明确 P=Q 时取零 |
| 06-3.2 | 核对离散例的数值与对数底 | C 的 `c-example` | 复算约 0.193，并注明自然对数单位 |
| 06-3.4 | 设计 P、Q 柱状图与方向性对照 | A 的 `a-direction`、B 的 `b-asymmetry` | 图中方向和权重清楚，不把 KL 标成对称距离 |
| 06-4 | 用代码计算不同 Q 的散度 | C 的 `c-example` | 输入合法概率向量，输出非负值并处理 q=0 |
| 06-5 | 比较 KL 与 JS 散度、交叉熵 | B 的 `b-asymmetry` | 写清对称化和有限性的差别 |
| 06-6 | 融合公式、柱状图和阅读顺序 | A、B、C 全部锚点 | 图文衔接自然，保留 C 独立查阅 |
| T18B | 若实现可调分布，联动重算散度 | C 的 `c-formula` | 修改 Q 后结果即时更新且不接受负概率 |
