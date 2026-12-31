# ml-mse-mae-r2 · MSE、MAE 与 R²

## 一、已有成果与教学主线

房价误差集中到一条记录会怎样？残差 (−2,1,1) 与 (−4,0,0) 的绝对值和相同，平方和不同。R² 还需真实标签的总离差。

## 二、建议阅读顺序与公式位置

A `a-three-views` → A `a-judgment` → B `b-definition` → B `b-meaning` → B `b-condition`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| A `a-judgment` 后 | C `formula-mse-mae` | `latex/mse-mae.tex` | 平均平方与绝对偏差 |
| B `b-definition` 后 | C `formula-r2` | `latex/r2.tex` | 均值基线 |

## 三、逐图衔接

**同总量的不同分布**（待制，06-6）。A `a-judgment` 后，接 B `b-definition`。并列绝对贡献 2+1+1 与 4+0+0，再画平方贡献 4+1+1 与 16+0+0。接回平均指标与单位。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 复算两组残差，检查 R² 分母 | B `b-definition`，C `formula-mse-mae`、C `formula-r2` | MAE 均为 4/3，MSE 为 2、16/3。只有残差时不输出 R²。 |
| 06-6 | 制作并嵌入《同总量的不同分布》，按上表穿插公式 | A `a-judgment` → B `b-definition`，参考 06-3.2 的核对结果 | 区分平方单位与原单位，SS_tot 为零时不套公式。收起 C 后仍能解释图中判断。 |
