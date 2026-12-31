# opt-lagrange-multiplier · 拉格朗日乘子

## 一、已有成果与教学主线

最小化 x²+2y²，x+y=6。沿直线转移任务，(4,2) 处边际能耗均为 8。采用目标减 λ 倍残差的约定，乘子还给出最优值的边际变化。

## 二、建议阅读顺序与公式位置

A `a-line` → A `a-transfer` → B `b-tangent` → B `b-multiplier` → B `b-value` → B `b-limit`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-multiplier` 后 | C `c-lagrangian` | `latex/lagrangian.tex` | 残差符号 |
| B `b-tangent` 后 | C `c-stationary` | `latex/stationary.tex` | 相切条件 |
| B `b-value` 后 | C `c-value` | `latex/value.tex` | 价值函数 |

## 三、逐图衔接

**沿线与法向**（待制，06-6）。B `b-tangent` 后，接 B `b-multiplier`。画可行线和能耗 24 的椭圆，切点标 (4,2)、切向 (1,−1) 与梯度 (8,8)。由法向比例引入 λ。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从约束消元求 V(b)，再对订单量求导 | B `b-value`，C `c-lagrangian`、C `c-stationary`、C `c-value` | V=2b²/3，b=6 时导数 8，增加 0.1 的真实增量约 0.807。 |
| 06-6 | 制作并嵌入《沿线与法向》，按上表穿插公式 | B `b-tangent` → B `b-multiplier`，参考 06-3.1 的核对结果 | 区分一阶估算与精确增量，用正二次项确认极小。收起 C 后仍能解释图中判断。 |
