# ml-generalization-error · 泛化误差

## 一、已有成果与教学主线

20 个点的弯曲拟合说明记忆风险。比较 A、B 时训练与验证排序相反。总体风险是固定模型对独立同分布新样本的期望，验证均值只是估计。

## 二、建议阅读顺序与公式位置

A `a-gap` → A `a-judge` → B `b-definition` → B `b-gap` → B `b-condition`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-risk` | `latex/risk.tex` | 总体期望 |
| B `b-definition` 后 | C `formula-empirical-risk` | `latex/empirical-risk.tex` | 训练均值 |
| B `b-gap` 后 | C `formula-gap` | `latex/gap.tex` | 风险差 |

## 三、逐图衔接

**两组误差**（待制，06-6）。A `a-judge` 后，接 B `b-definition`。分组标训练与验证，A 为 0.5、1.2，B 为 0.8、0.9。看到名次翻转后区分总体与样本。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 复核两组观测差距，固定损失口径 | B `b-gap`，C `formula-risk`、C `formula-empirical-risk`、C `formula-gap` | A 为 0.7，B 为 0.1，不能据此保证未来排序。 |
| 06-6 | 制作并嵌入《两组误差》，按上表穿插公式 | A `a-judge` → B `b-definition`，参考 06-3.2 的核对结果 | 区分 A 的验证例和 C 另设的独立测试例，提醒分布漂移。收起 C 后仍能解释图中判断。 |
