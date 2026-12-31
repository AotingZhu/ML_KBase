# stat-laplace-smoothing · 拉普拉斯平滑

## 本轮已完成

- ID：`stat-laplace-smoothing`，名称：拉普拉斯平滑。
- 核心问题：如何避免未见事件的零概率，同时保留观测频率的主导作用？
- 主例：K=4、计数(3,1,0,0)、α=1。
- 关键符号：c_k 为类别计数，N 为总计数，K 为类别数，α 为每类伪计数。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A `a-zero-count` → A `a-urn` → A `a-judgment` → B `b-definition` → B `b-mechanism` → B `b-sequence`

C 可独立查阅，文字顺序为 `c-counts` → `c-formula` → `c-example` → `c-limit`。在 B `b-definition` 后取 C `c-formulas`（`latex/formulas.tex`）中的对应关系，解释分母为何增加 αK。

## 逐图说明

**原始计数与加一后计数**（待制）。06-6 在 A `a-urn` 后嵌入，接 A `a-judgment`。并列 (3,1,0,0) 与 (4,2,1,1)，标总数 4→8。零计数转为概率 1/8，过渡到固定 α 随样本增加影响减弱。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 解释分母 N+αK 的归一化来源 | C 的 `c-formula` | 证明各类估计和为 1 |
| 06-3.2 | 核对示例和 α 变化 | C 的 `c-example` | α=1 时输出准确，说明 α 增大导致更强收缩 |
| 06-3.4 | 设计计数平滑前后对照图 | A 的 `a-urn` | 读者能看到零计数获得正估计且总和不变 |
| 06-4 | 用代码实现计数表平滑 | C 的 `c-formula` | 输入 K、计数、α 后验证非负和为 1 |
| 06-5 | 比较加性平滑、Good-Turing 与 Dirichlet 先验 | B 的 `b-mechanism` | 写清适用场景和偏差来源 |
| 06-6 | 插图并融合 A、B、C | A `a-urn` → A `a-judgment`，C `c-formulas` | 图文顺序不打断公式解释 |
| T18B | 实现 α 可调并重算类别概率 | C 的 `c-formula` | α 变化可观察，禁止出现未归一化结果 |
