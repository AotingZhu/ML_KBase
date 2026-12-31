# stat-likelihood · 似然函数

## 本轮已完成

- ID：`stat-likelihood`，名称：似然函数。
- 核心问题：固定已观察数据，如何比较不同参数的解释能力？
- 主例：10 次抛掷中 7 次正面，比较 θ=0.7 与 θ=0.2。
- 关键符号：x 为已观测数据，θ 为参数，L(θ|x)=p(x|θ)，区分参数评分与参数概率。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A `a-same-data` → A `a-direction` → A `a-judgment` → B `b-definition` → B `b-product` → B `b-boundary`

C 可独立查阅，文字顺序为 `c-notation` → `c-formula` → `c-bernoulli` → `c-distinction`。在 B `b-definition` 后取 C `c-formulas`（`latex/formulas.tex`）中的对应关系，解释固定数据看参数，乘积式在 B `b-product` 后。

## 逐图说明

**十抛七正的似然**（待制）。06-6 在 A `a-same-data` 后嵌入，接 A `a-direction`。横轴 θ 从 0 到 1，纵轴似然，标出 0.7 的峰与 0.2 的较低值。沿曲线移动时七正三反不变，再解释条件方向。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导 Bernoulli 似然和对数似然 | C 的 `c-bernoulli` | 说明组合项为何可在参数比较中忽略 |
| 06-3.2 | 复算 θ=0.7、0.2 的相对值 | C 的 `c-bernoulli` | 保持同一数据和同一模型 |
| 06-3.4 | 制作似然曲线 | A 的 `a-direction` | 轴标签和解释方向准确 |
| 06-4 | 用代码计算并最大化对数似然 | C 的 `c-formula` | 输出参数评分，不把它归一化成后验概率 |
| 06-5 | 比较似然、概率、后验与损失 | B 的 `b-boundary` | 用固定对象和条件说明四者差别 |
| 06-6 | 融合曲线与正文 | A `a-same-data` → A `a-direction`，C `c-formulas` | 读者能区分固定数据和变化参数 |
| T18B | 支持 θ 滑块与似然重算 | C 的 `c-formula` | θ 改变时曲线标记和数值同步更新 |
