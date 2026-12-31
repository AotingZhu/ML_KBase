# ml-loss-function · 损失函数

## 一、已有成果与教学主线

怎样把一次预测变成可训练的代价？分类用交叉熵与误判率分辨置信度，回归用平方与绝对偏差分辨大错。固定损失后再比较模型。

## 二、建议阅读顺序与公式位置

A `a-score` → A `a-judge` → B `b-definition` → B `b-role` → B `b-condition`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-sample-loss` | `latex/sample-loss.tex` | 单例代价 |
| B `b-definition` 后 | C `formula-empirical-risk` | `latex/empirical-risk.tex` | 经验风险 |
| B `b-role` 后 | C `formula-regularized` | `latex/regularized.tex` | 正则目标 |

## 三、逐图衔接

**从单例到均值**（待制，06-6）。B `b-definition` 后，接 B `b-role`。用两组等宽条表示 (1,3) 与 (1,9)，标均线 2、5。看到第二项改变整体尺度后再讲优化信号。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-5 | 比较按样本平均和另加 λΩ 的目标 | B `b-role`，C `formula-sample-loss`、C `formula-empirical-risk`、C `formula-regularized` | λ=0 时恢复经验均值，明确惩罚项不代表一次预测错误。 |
| 06-6 | 制作并嵌入《从单例到均值》，按上表穿插公式 | B `b-definition` → B `b-role`，参考 06-5 的核对结果 | 在分类换到回归时交代输出和单位变化，区分训练损失与评价指标。收起 C 后仍能解释图中判断。 |
