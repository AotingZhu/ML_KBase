# stat-law-total-probability · 全概率公式

## 本轮已完成

- ID：`stat-law-total-probability`，名称：全概率公式。
- 核心问题：已知各路径内概率，如何得到总体概率？
- 主例：两条安检通道，比例 0.6/0.4，抽查率 0.1/0.3。
- 关键符号：A 为目标事件，B_k 为互斥完备划分。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A `a-route` → A `a-partition` → A `a-judgment` → B `b-definition` → B `b-mechanism` → B `b-condition`

C 可独立查阅，文字顺序为 `c-events` → `c-formula` → `c-example` → `c-two-case`。在 B `b-mechanism` 后取 C `c-formulas`（`latex/formulas.tex`）中的对应关系，解释按划分求和。

## 逐图说明

**安检通道概率树**（待制）。06-6 在 A `a-route` 后嵌入，接 A `a-partition`。两枝标 0.6×0.1=0.06 和 0.4×0.3=0.12，合流为 0.18。由路径为何只能计一次转向互斥完备条件。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从事件分解推导公式 | B 的 `b-mechanism` | 写清互斥并集与条件概率乘法 |
| 06-3.2 | 复算两通道例 | C 的 `c-example` | 输出 0.18，权重和为 1 |
| 06-3.3 | 设计通道比例动态 | A 的 `a-judgment` | 改变权重后总概率按加权结果变化 |
| 06-3.4 | 制作概率树 | A 的 `a-route` | 箭头方向和每条路径概率可读 |
| 06-4 | 编程计算多分支全概率 | C 的 `c-formula` | 检查划分完备、概率非负且总和为 1 |
| 06-5 | 连接贝叶斯公式与条件概率 | B 的 `b-condition` | 区分正向汇总与反向推断 |
| 06-6 | 融合概率树和公式 | A `a-route` → A `a-partition`，C `c-formulas` | 图后自然引出求和表达式 |
| T18B | 支持分支权重与条件概率调节 | C 的 `c-formula` | 每次调节重新计算并显示各项贡献 |
