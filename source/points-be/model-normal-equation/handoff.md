# 正规方程（model-normal-equation） · 06-2 交接

## 本轮已完成

一条拟合线仍有残差，如何确认再移动或转动都无益？固定三对距离和时间 (1,4)、(2,5)、(3,9)。X 首列全 1，参数 β 依次为截距和斜率。最小二乘解 (1,2.5)，残差 r=(0.5,−1,0.5)。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/`、`handoff.md`。公式源码见下表。普通配图尚待制作。

## 建议阅读顺序

`a-stop` → `a-knobs` → `b-test` → `b-right` → `a-trap` → `b-system` → `b-rank`

在下列正文段落就近引用 C 中的公式，避免重复排印。

| 正文锚点 | 公式锚点 | 源码 | 随式说明 |
|---|---|---|---|
| `a-knobs` | `formula-objective` | `latex/objective.tex` | `c-objective` |
| `b-system` | `formula-normal` | `latex/normal.tex` | `c-normal` |
| `b-right` | `formula-change` | `latex/change.tex` | `c-change` |

C 独立查阅顺序为 `formula-objective` → `c-objective` → `formula-normal` → `c-normal` → `formula-change` → `c-change`。

## 普通配图设计

### 《预测平面上的落点》 · B 模块

由 06-6 放在 `b-test` 之后、`b-right` 之前。在三维样本空间用两个列向量张成过原点的平面。标出实测点 y、垂足 Xβ̂ 和平面内另一点 Xβ̂+u。由垂足分别向 y 与另一点画残差和 u，标直角，连接另一点和 y。

指出斜边代表新残差，接下段解释平方和为何增加。图中三轴是三单的预测时间，勿画成距离与时间的二维散点。

## 后续工作与验收

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 展开平方和的梯度给出必要条件，用任意增量的平方差证明充分性。 | `formula-objective`、`formula-normal`、`formula-change` | 不预设可逆，明确何时右端增量为零。 |
| 06-4 | 用最小二乘求解器分别处理两列设计与追加米制距离的三列设计。 | `formula-normal`、`b-rank` | 矩阵秩均为 2，拟合值均为 (3.5,6,8.5)，残差与各列内积在数值容差内为零。 |
| 06-5 | 比较残差和为零、全部列正交与唯一解三个条件，并去掉常数列再试。 | `a-trap`、`b-rank` | 用常数预测 6 否定第一项的充分性，说明无截距时残差和未必为零。 |
| 06-6 | 制作并嵌入《预测平面上的落点》，按上表关联公式，融合正文并保留 C 独立入口。 | `b-test` 之后、`b-right` 之前 | 指出斜边代表新残差，接下段解释平方和为何增加。图中三轴是三单的预测时间，勿画成距离与时间的二维散点。 隐去模块标题连读，收起数学说明后仍能完成判断。 |
