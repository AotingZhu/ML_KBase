# ml-logistic-loss · 逻辑损失

## 一、已有成果与教学主线

二分类用 z 经 sigmoid 得 p，真实标签 y 选择应取对数的概率。先比较正类置信度，再交换标签说明惩罚方向随之改变。

## 二、建议阅读顺序与公式位置

A `a-probability` → A `a-judge` → B `b-definition` → B `b-mechanism` → B `b-condition`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-mechanism` 后 | C `formula-sigmoid` | `latex/sigmoid.tex` | 分数到概率 |
| B `b-definition` 后 | C `formula-loss` | `latex/loss.tex` | 二元交叉熵 |
| B `b-mechanism` 后 | C `formula-average` | `latex/average.tex` | 批量平均 |

## 三、逐图衔接

**两条对数曲线**（待制，06-6）。A `a-judge` 后，接 B `b-definition`。横轴 p∈(0,1)，分别标 y=1 和 0，在 0.2、0.8 处画竖线。观察互换后由标签选择机制解释。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 按自然对数计算两端的正类损失并交换标签 | B `b-mechanism`，C `formula-sigmoid`、C `formula-loss`、C `formula-average` | y=1 时依次约 1.609、0.223，y=0 时次序相反。 |
| 06-6 | 制作并嵌入《两条对数曲线》，按上表穿插公式 | A `a-judge` → B `b-definition`，参考 06-3.2 的核对结果 | 明确 0.8 和 0.2 在阈值 0.5 下分类不同，同判类比较用 0.9 与 0.6。收起 C 后仍能解释图中判断。 |
