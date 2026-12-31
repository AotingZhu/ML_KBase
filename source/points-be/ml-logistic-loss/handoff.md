# ml-logistic-loss · 逻辑损失

## 一、已有成果与教学主线

先看标签 1 下的 0.9、0.6、0.1，再交换标签检验 0.8 与 0.2 的代价。y 取 0 或 1，分数 z 经 sigmoid 得到正类概率 p，错误且自信时惩罚大。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-probability` → A `a-judge` → B `b-definition` → B `b-mechanism` → B `b-condition`

数学基础从 C `c-probability` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `formula-loss` | `latex/loss.tex` | B `b-definition`，按真实标签选对数项 |
| C `formula-sigmoid` | `latex/sigmoid.tex` | B `b-mechanism`，由分数计算概率 |
| C `formula-average` | `latex/average.tex` | B `b-mechanism`，将单例损失汇总为训练目标 |

## 三、逐图衔接

**《同一概率，两种标签》**（待 06-6 制作）放在 A `a-judge` 之后。横轴 p 在开区间 (0,1)，画 −log p 与 −log(1−p)，在 0.2、0.8 标对应点。观察标签交换后高低对调。

接到 B `b-definition`，展开二元交叉熵的两项，说明哪一项被保留。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.2 | 用自然对数核对 y=1 时 p=0.8 与 0.2 的代价 | B `b-definition`、C `formula-sigmoid`、C `formula-loss`、C `formula-average` | 分别约 0.223、1.609，标签为 0 时交换。横轴不得混用 z，极端值接到稳定计算。将核对结果交给 06-6。 |
| 06-4 | 对同一组二元标签比较概率写法和稳定的分数写法 | B `b-condition`、C `formula-sigmoid`、C `formula-loss`、C `formula-average` | 中等分数数值一致，极端有限分数避免直接求 log(0)。 |
| 06-6 | 制作并嵌入《同一概率，两种标签》，按第二节穿插公式，保留 C 独立入口 | A `a-judge` → B `b-definition`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出标签交换后高低对调。 |
