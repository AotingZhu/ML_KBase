# math-eigendecomposition · 特征分解

## 一、已有成果与教学主线

如何跳过十轮逐次计算？A 把 (x,y) 变成 (2x+y,x+2y)，初值 (2,0) 的同向与反向分量分别乘 3 和 1。末尾用剪切说明缺少特征基时的限制。

## 二、建议阅读顺序与公式位置

A `a-repeat` → A `a-split` → B `b-basis` → B `b-pipeline` → B `b-return` → B `b-limit`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-pipeline` 后 | C `c-factor` | `latex/factor.tex` | 特征基分解 |
| B `b-pipeline` 后 | C `c-change` | `latex/change.tex` | 坐标转换 |
| B `b-return` 后 | C `c-powers` | `latex/powers.tex` | 重复作用 |

## 三、逐图衔接

**两条独立通道**（待制，06-6）。B `b-basis` 后，接 B `b-pipeline`。以两条对角线为基，标 (1,1) 与 (1,−1)，第一轮分别乘 3、1，合成 (4,2)。据此读出换基和还原的次序。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从 AP=PΛ 推到 k 次幂，检查 P 的可逆性 | B `b-return`，C `c-factor`、C `c-change`、C `c-powers` | 第十轮恢复 (59050,59048)，两项仍差 2，不能把 P 的列序与 Λ 分开换。 |
| 06-6 | 制作并嵌入《两条独立通道》，按上表穿插公式 | B `b-basis` → B `b-pipeline`，参考 06-3.1 的核对结果 | 按从右到左的作用顺序读矩阵乘积，再交代剪切为何不能照搬。收起 C 后仍能解释图中判断。 |
