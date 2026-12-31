# opt-strong-convexity · 强凸性 · 06-2 交接

## 已完成

`opt-strong-convexity`

函数只有一个最低点，能否保证走远时损失至少增加多少？全实轴比较 x² 与 x⁴，欧氏范数下采用 μ/2 的约定。固定参照点 0，另用 x＝1 检查非水平切线。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、下表列出的公式源码及本文件。普通图已完成教学设计，尚待 06-6 制作。

## 正文与公式

A、B 连读顺序为 `a-floor` → `a-guide` → `b-support` → `b-test` → `a-domain` → `b-bound`。

按下表在相应段落提供公式查阅入口，C 可单独展开，顺序为 `c-setting` → `c-support` → `c-vectors` → `c-curvature` → `c-matrix` → `c-distance` → `c-error`。

| 正文位置 | C 公式锚点 | 源码 |
|---|---|---|
| `b-support`、`b-test` | `c-support` | `latex/support.tex` |
| `a-domain` | `c-curvature` | `latex/curvature.tex` |
| `a-floor`、`b-bound` | `c-distance` | `latex/distance.tex` |

## 图文衔接

**切线之上的余量**（B，b-support 和 b-test 之间）。横轴刻度 x，纵轴损失，画 x² 与切线 2x−1，标 (1,1)，在 x＝3 处标注从 5 到 9 的竖线，横向括号标位移 2。让读者比较竖向差 4 与横向位移平方，再接 b-test 将起点推广到任意位置。

## 后续工作

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 说明统一曲率如何约束函数值 | c-curvature → c-support → c-distance，在开凸域沿线段积分 | 积分权重给出 1/2，指出最后一步所用的无约束驻点条件 |
| 06-3.4 | 比较全域和局部的曲率下界 | a-domain、c-curvature，分别画 2 与 12x² | 标出 0 处和区间 [1,3] 的最小曲率，横轴注明定义域，避免与损失值混用 |
| 06-5 | 厘清严格凸、强凸及梯度光滑 | b-test、b-bound，用全实轴 x⁴ 与 x²＋x⁴ | 前者严格凸但非强凸，后者强凸且二阶导数无上界 |
| 06-6 | 制作切线之上的余量并接回刻度估计 | b-support → b-test，末段 b-bound 回扣 a-floor | 图中距离沿横轴量，区分全域与区间，核验 0.01 的保证仅对应指定平方例 |
