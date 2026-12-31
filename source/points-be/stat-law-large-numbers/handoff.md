# stat-law-large-numbers · 大数定律

## 本轮已完成

- ID：`stat-law-large-numbers`，名称：大数定律。
- 核心问题：为什么重复观测的平均值会逐渐稳定到总体期望？
- 主例：p=0.5 的重复抛硬币，比较 n=100 与 n=10,000。
- 关键符号：X_i、n、\bar X_n、μ、σ²，明确区分依概率收敛和逐条路径保证。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A `a-coins` → A `a-not-guarantee` → A `a-judgment` → B `b-definition` → B `b-mechanism` → B `b-scope`

C 可独立查阅，文字顺序为 `c-variables` → `c-formula` → `c-variance` → `c-example`。在 B `b-definition` 后取 C `c-formulas`（`latex/formulas.tex`）中的对应关系，解释依概率收敛和方差的附加条件。

## 逐图说明

**多条硬币均值路径**（待制）。06-6 在 A `a-coins` 后嵌入，接 A `a-not-guarantee`。横轴 n、纵轴正面比例，标 μ=0.5，在 100、10000 处另标抽样标准差 0.05、0.005。允许路径反复穿越均值，引出单次偏离没有保证。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从方差或切比雪夫不等式说明收敛 | B 的 `b-mechanism` | 区分有限方差证明与一般有限期望版本 |
| 06-3.2 | 复算 n=100、10000 的标准差 | C 的 `c-example` | 输出 0.05 与 0.005，并写明条件 |
| 06-3.3 | 设计样本量变化动态 | A 的 `a-coins` | 能观察路径波动减小而非单调下降 |
| 06-3.4 | 设计多路径收敛图 | B 的 `b-definition` | 图例标出 μ 和 ε 带宽 |
| 06-4 | 用代码模拟 Bernoulli 样本均值 | C 的 `c-variance` | 可复现实验并输出均值、标准差 |
| 06-5 | 比较大数定律与中心极限定理 | B 的 `b-scope` | 明确一个讲稳定性，一个讲标准化分布 |
| 06-6 | 融合折线图与公式 | A `a-coins` → A `a-not-guarantee`，C `c-formulas` | 保留“高概率靠近”而非绝对保证 |
| T18B | 实现 n 可调的模拟播放 | C 的 `c-example` | 更新路径和统计量，随机种子可复现 |
