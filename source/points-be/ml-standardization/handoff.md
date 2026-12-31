# ml-standardization · 标准化

## 一、已有成果与教学主线

查询 (10 千米,1000 克)，甲相差 4 千米，乙相差 50 克。以训练列 2 千米、100 克为一格，乙更近。统一换算单位不改变格数。

## 二、建议阅读顺序与公式位置

A `a-units` → A `a-ticks` → B `b-transform` → B `b-meaning` → B `b-freeze` → B `b-limits`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-transform` 后 | C `c-scale` | `latex/scale.tex` | 训练统计量 |
| B `b-transform` 后 | C `c-zscore` | `latex/zscore.tex` | 逐列换算 |
| B `b-meaning` 后 | C `c-distance` | `latex/distance.tex` | 距离平方 |

## 三、逐图衔接

**两把尺度尺**（待制，06-6）。A `a-ticks` 后，接 B `b-transform`。并排标 4/2 与 50/100，重量再标 0.05/0.1 千克。读出两格与半格，引出标准分数。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 固定训练统计量，将重量与尺度同时换成千克 | B `b-meaning`，C `c-scale`、C `c-zscore`、C `c-distance` | 甲乙平方距离仍为 4 和 0.25，按 n 求训练方差。 |
| 06-6 | 制作并嵌入《两把尺度尺》，按上表穿插公式 | A `a-ticks` → B `b-transform`，参考 06-3.2 的核对结果 | 区分距离与距离平方，新批次不重估尺度，常数列不直接除零。收起 C 后仍能解释图中判断。 |
