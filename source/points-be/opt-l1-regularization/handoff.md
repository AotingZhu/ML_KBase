# opt-l1-regularization · L1 正则化

## 一、已有成果与教学主线

为什么第二个旋钮会停在零？两项独立、单位曲率的二次损失以 z=(3,0.6) 为中心，绝对值单价 λ=1。零点左右斜率解释稀疏性。

## 二、建议阅读顺序与公式位置

A `a-dials` → A `a-price` → B `b-cost` → B `b-threshold` → B `b-corner` → B `b-context`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-cost` 后 | C `c-penalty` | `latex/penalty.tex` | 惩罚 |
| B `b-corner` 后 | C `c-balance` | `latex/balance.tex` | 零点平衡 |
| B `b-threshold` 后 | C `c-soft` | `latex/soft.tex` | 软阈值 |

## 三、逐图衔接

**两个旋钮的停点**（待制，06-6）。B `b-threshold` 后，接 B `b-corner`。横轴为 λ，纵轴为系数，标折点 0.6 和 3，圈出 λ=1 时的 (2,0)。由第二条零平台转入尖角机制。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 固定 z，将 λ 从 1 改为 0.5 | B `b-threshold`，C `c-penalty`、C `c-balance`、C `c-soft` | 结果从 (2,0) 到 (2.5,0.1)，等于阈值时取零。 |
| 06-6 | 制作并嵌入《两个旋钮的停点》，按上表穿插公式 | B `b-threshold` → B `b-corner`，参考 06-3.2 的核对结果 | 说明相关特征的最优系数不能由普通回归逐项截断得到。收起 C 后仍能解释图中判断。 |
