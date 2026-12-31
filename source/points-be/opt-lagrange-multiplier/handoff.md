# opt-lagrange-multiplier · 拉格朗日乘子

## 一、已有成果与教学主线

连续任务 x+y=6 下最小化 x²+2y²，能耗沿线先降后升。最优点 (4,2) 的共同边际代价 λ=8，订单增量展示局部敏感性，配方另证唯一最小。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-line` → A `a-transfer` → B `b-tangent` → B `b-multiplier` → B `b-value` → B `b-limit`

数学基础从 C `c-question` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `c-lagrangian` | `latex/lagrangian.tex` | B `b-multiplier`，约束项采用减号 |
| C `c-stationary` | `latex/stationary.tex` | B `b-multiplier`，同时满足梯度平行和原约束 |
| C `c-value` | `latex/value.tex` | B `b-value`，最优值对总量 b 求导 |

## 三、逐图衔接

**《沿直线转移任务》**（待 06-6 制作）放在 A `a-transfer` 之后。画 x+y=6 与能耗等高线，标 (3,3)、(4,2)、(5,1) 的能耗 27、24、27，在切点画法向 (1,1) 与梯度 (8,8)。观察可行切向与梯度垂直。

接到 B `b-tangent`，把转移一小份的净变化写成两台机器的边际差。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.1 | 在给定符号约定下解驻点和可行性方程 | B `b-multiplier`、C `c-lagrangian`、C `c-stationary`、C `c-value` | 给出 V(b)=2b²/3 与 V′(6)=8，并用原约束验证极小值。 |
| 06-3.2 | 总量从 6 变到 6.1，各自重新优化 | B `b-value`、C `c-lagrangian`、C `c-stationary`、C `c-value` | 一阶估计增加 0.8，精确增量约 0.807。分清乘子局部解释与有限变化，保留末段充分性检查。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《沿直线转移任务》，按第二节穿插公式，保留 C 独立入口 | A `a-transfer` → B `b-tangent`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出可行切向与梯度垂直。 |
