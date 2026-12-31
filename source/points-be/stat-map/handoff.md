## 本轮已完成

- ID：`stat-map`，名称：最大后验估计。
- 核心问题：如何在数据证据之外纳入先验可信度进行点估计？
- 主例：Bernoulli n=1、x=1，Beta(2,2) 先验，MAP=2/3，MLE=1。
- 关键符号：θ 为参数，p(θ) 为先验，p(θ|x) 为后验。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A 的 `a-data-prior`、`a-shrink` → B 的 `b-definition`、`b-mechanism` → C 的 `c-formula`、`c-beta`、`c-example` → B 的 `b-scope`。

## 逐图说明

建议 06-6 在 A 的 `a-shrink` 后绘制同一似然、先验和后验曲线，标出 MLE 与 MAP。图注说明纵轴是各自的密度或未归一化评分，不能把三条曲线直接当成同一量纲比较。图后承接 B 的 `b-mechanism`。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导后验乘积与 Beta-Bernoulli 共轭 | C 的 `c-formula`、`c-beta` | 说明证据项与 θ 无关的原因 |
| 06-3.2 | 复算 n=1 示例 | C 的 `c-example` | MAP=2/3，MLE=1，分母条件明确 |
| 06-3.4 | 设计 MLE/MAP 曲线对照 | A 的 `a-shrink` | 标注先验作用，避免密度混淆 |
| 06-4 | 编程计算不同先验下的 MAP | C 的 `c-log` | 输出最优 θ 并验证参数范围 |
| 06-5 | 比较 MAP、MLE 与后验均值 | B 的 `b-scope` | 说明三种点估计的定义和差别 |
| 06-6 | 融合曲线、公式和先验说明 | A、B、C 锚点 | 保留先验与数据的双重来源 |
| T18B | 提供先验参数和数据量调节 | C 的 `c-beta` | 调节后后验、MAP、MLE 同步更新 |
