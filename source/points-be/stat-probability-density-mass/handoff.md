# stat-probability-density-mass · 概率密度与概率质量

## 本轮已完成

- ID：`stat-probability-density-mass`，名称：概率密度与概率质量。
- 核心问题：离散点概率与连续区间概率为什么分别用求和和积分？
- 主例：Uniform(0,2)，密度 1/2，区间概率 0.25，单点概率 0。
- 关键符号：p_X 是概率质量函数，f_X 是概率密度，F_X 是累积分布函数。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A `a-two-representations` → A `a-density-height` → A `a-judgment` → B `b-pmf` → B `b-pdf` → B `b-cdf` → B `b-measure`

C 可独立查阅，文字顺序为 `c-pmf` → `c-pdf` → `c-cdf` → `c-example`。在 B `b-pmf` 后取 C `c-formulas`（`latex/formulas.tex`）中的对应关系，解释质量函数，积分式在 B `b-pdf` 后。

## 逐图说明

**质量柱与密度面积**（待制）。06-6 在 A `a-density-height` 后嵌入，接 A `a-judgment`。左标离散柱高，右画 [0,2] 上高度 1/2 的密度，阴影 [0.5,1] 面积 0.25，x=1 单点概率零。再讨论密度能否超过 1。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导质量归一化与区间概率 | C 的 `c-pmf`、`c-pdf` | 区分求和、积分和单点概率 |
| 06-3.2 | 复算 Uniform(0,2) 示例 | C 的 `c-example` | 输出 0.25 与 0，密度保持 1/2 |
| 06-3.4 | 设计 pmf/pdf 并排图 | A 的 `a-density-height` | 轴、柱高、面积和单位标注正确 |
| 06-4 | 用代码计算质量和区间积分 | B 的 `b-cdf` | 支持离散、连续两种输入并验证归一化 |
| 06-5 | 比较 pmf、pdf、CDF 与混合分布 | B 的 `b-measure` | 说明函数类型和解释范围 |
| 06-6 | 融合双图和区间概率公式 | A `a-density-height` → A `a-judgment`，C `c-formulas` | 阅读者不会把密度高度当概率 |
| T18B | 实现区间选择与面积计算 | C 的 `c-pdf` | 端点变化时面积实时更新 |
