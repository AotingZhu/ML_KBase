# ml-normalization · 归一化

## 一、已有成果与教学主线

身高和收入的距离贡献引出按列缩放。用训练列 (2,4,6) 说明保序和越界，对比使用均值和标准差的标准化。

## 二、建议阅读顺序与公式位置

A `a-scale` → A `a-judgment` → B `b-definition` → B `b-methods` → B `b-leakage`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| A `a-judgment` 后 | C `formula-minmax` | `latex/minmax.tex` | 最小最大变换 |
| B `b-methods` 后 | C `formula-standard` | `latex/standard.tex` | 标准分数 |
| B `b-methods` 后 | C `formula-target-range` | `latex/target-range.tex` | 区间推广 |

## 三、逐图衔接

**两条对齐数轴**（待制，06-6）。A `a-judgment` 后，接 B `b-definition`。对应 2→0、4→0.5、6→1，延长虚线到测试点 8→1.5。由越界引出训练期固定参数。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 固定训练端点 2 和 6，改变测试值及目标区间 | B `b-methods`，C `formula-minmax`、C `formula-standard`、C `formula-target-range` | 8 在单位区间映射下得到 1.5，常数列单列处理。 |
| 06-6 | 制作并嵌入《两条对齐数轴》，按上表穿插公式 | A `a-judgment` → B `b-definition`，参考 06-3.2 的核对结果 | 禁止把测试值截回 1 或重估端点，区分缩放和标准化。收起 C 后仍能解释图中判断。 |
