# opt-objective-function · 目标函数

## 一、已有成果与教学主线

配送耗时 10、10、40 分钟。常数预报 w 按绝对损失选中位数 10，按平方损失选均值 20。上限 15 改变可行解。

## 二、建议阅读顺序与公式位置

A `a-choice` → A `a-score` → B `b-define` → B `b-why` → B `b-feasible` → B `b-evaluate`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-define` 后 | C `c-objective` | `latex/objective.tex` | 可行集与最小化 |
| A `a-score` 后 | C `c-scores` | `latex/scores.tex` | 两种评分 |
| B `b-feasible` 后 | C `c-square` | `latex/square.tex` | 约束最小值 |

## 三、逐图衔接

**同一记录两套评分**（待制，06-6）。A `a-score` 后，接 B `b-define`。分面画平均绝对和平均平方损失，横轴 w，纵轴分别标分钟与分钟平方，最低点 10、20。由名次反转过渡到标量目标。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 配方并将平方目标限制在 [0,15] | B `b-feasible`，C `c-objective`、C `c-scores`、C `c-square` | 无约束最小平均值 200，受限最优 w=15，平均值 225。 |
| 06-6 | 制作并嵌入《同一记录两套评分》，按上表穿插公式 | A `a-score` → B `b-define`，参考 06-3.1 的核对结果 | 标明正文总分是平均值三倍，区分参数与目标值。收起 C 后仍能解释图中判断。 |
