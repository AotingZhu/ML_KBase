# ml-missing-imputation · 缺失值填补

## 一、已有成果与教学主线

收入未填与真实零含义不同。年龄例比较中位数与分组处理，地区或设备集中缺失说明必须考虑机制。训练折观测值确定 q，再应用到留出折。

## 二、建议阅读顺序与公式位置

A `a-missing` → A `a-judge` → B `b-definition` → B `b-mechanism` → B `b-condition`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| A `a-judge` 后 | C `formula-indicator` | `latex/indicator.tex` | 缺失标记 |
| B `b-definition` 后 | C `formula-median` | `latex/median.tex` | 列中位数 |
| B `b-mechanism` 后 | C `formula-impute` | `latex/impute.tex` | 按掩码替换 |

## 三、逐图衔接

**保留缺失来源**（待制，06-6）。B `b-definition` 后，接 B `b-mechanism`。并列原列、r、M、填后列，真实零标 r=1，缺失标 M=1 并填 q。引出统计量的选择和局限。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-4 | 固定训练折的 q，分别输入真零与缺失 | B `b-mechanism`，C `formula-indicator`、C `formula-median`、C `formula-impute` | 输出 (0,0) 与 (q,1)，按条件选择，避免实际运算中 0 乘 NaN。 |
| 06-6 | 制作并嵌入《保留缺失来源》，按上表穿插公式 | B `b-definition` → B `b-mechanism`，参考 06-4 的核对结果 | 切换收入和年龄时交代目的，强调验证数据不参与中位数计算。收起 C 后仍能解释图中判断。 |
