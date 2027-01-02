# ml-hyperparameter-tuning｜超参数选择 · 06-2 交接

> 读取基准：`main` @ `7b678603a8e144a9f28c0d03f8df149e71466105`

## 一、已有成果与教学主线

本点已核实 `modules/A.json`、`modules/B.json`、`modules/C.json`。本文件只交接现有内容，不改写原模块。

- **核心问题与切入**　A 从 `a-choice` 开始，原文切入为“学习率、树深、正则强度等设置要在训练前选择。树深 2 可能欠拟合，树深 20 可能记住噪声。问题是怎样用未参与拟合的数据选择合适的设置。”。
- **机制承接**　B 从 `b-definition` 解释“超参数是训练算法开始前给定的控制量，例如正则化强度 λ、学习率 η 或树最大深度。超参数选择是在候选集合 Λ 中，以验证性能估计每个设置的泛化表现，再选出较好的设置。”。
- **结论与判断**　连读至 B 的 `b-risk`，应回到正文判断“应固定评价指标、搜索空间和随机种子等协议。若反复根据测试集结果修改设置，测试集就参与了选择，最终测试误差会偏乐观。搜索次数很多时，验证集最小值也可能有偶然优势。”。
- **保持一致**　主线中的符号、数值、单位和成立条件以 A/B/C 原文及下列公式源码为准，不在后续步骤中自行替换。

## 二、建议阅读顺序与公式位置

**A、B 正文顺序**　A：`a-choice` → `a-procedure`；B：`b-definition` → `b-split` → `b-risk`。建议先完成 A 的现象或问题，再进入 B 的定义、机制和条件，必要时回到 A 的最后判断核对结论。

**C 独立查阅顺序**　`c-notation` → `c-validation` → `c-kfold` → `c-example` → `formula-validation-risk` → `formula-argmin` → `formula-cv`。

| 主线引用位置 | 公式锚点 | 本点源码 | 阅读目的 |
| --- | --- | --- | --- |
| `b-definition` 后 | `formula-validation-risk` | `latex/validation-risk.tex` | 就地解释公式，核对符号、维度、条件与正文判断 |
| `b-definition` 后 | `formula-argmin` | `latex/argmin.tex` | 就地解释公式，核对符号、维度、条件与正文判断 |
| `b-definition` 后 | `formula-cv` | `latex/cv.tex` | 就地解释公式，核对符号、维度、条件与正文判断 |

## 三、逐图衔接

### 主线现象图

- **位置**　模块 A 的 `a-choice` 后，衔接到 `a-procedure`。
- **要解决的问题**　把“学习率、树深、正则强度等设置要在训练前选择。树深 2 可能欠拟合，树深 20 可能记住噪声。问题是怎样用未参与拟合的数据选择合适的设置。”中的对象关系变成可观察关系。
- **对象与标注**　严格复用该段已经出现的对象、符号、数值和单位，不新增样本或参数。
- **观察结论**　读者应能复述该段最后的判断，并在下一段 B 的 `b-definition` 看到机制解释。
- **接手步骤**　待 06-3.4 设计图稿，06-6 结合实际图稿调整插入位置和过渡文字。

### 机制或公式图

- **位置**　模块 B 的 `b-definition` 后，接近 C 的 `formula-validation-risk` 公式解释处。
- **要解决的问题**　说明“超参数是训练算法开始前给定的控制量，例如正则化强度 λ、学习率 η 或树最大深度。超参数选择是在候选集合 Λ 中，以验证性能估计每个设置的泛化表现，再选出较好的设置。”中的关键机制如何产生结果。
- **对象与标注**　沿用 B/C 中已出现的变量、关系和条件。公式标注直接引用 `latex/` 源码，不在图中另造记号。
- **观察结论**　图后应能回答 B 段提出的机制问题，再承接 C 的逐项说明。
- **接手步骤**　待 06-3.4 与 06-6 完成；当前仓库未核实到已制作图片路径。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
| --- | --- | --- | --- |
| 06-3.1 数学推导 D | 从 C 中的首个公式到末个公式补齐完整推导，标出定义、变形和成立条件。 | `modules/C.json` 的 `c-notation` → `c-validation` → `c-kfold` → `c-example` → `formula-validation-risk` → `formula-argmin` → `formula-cv`，以及 `latex/validation-risk.tex`、`latex/argmin.tex`、`latex/cv.tex` | 推导结果与公式源码逐项一致，符号和条件可复核。 |
| 06-3.2 参数定义与计算基准 | 固定正文出现的输入、参数、维度、单位和数值，做一次独立代入核对。 | `modules/C.json` 与 `latex/validation-risk.tex`、`latex/argmin.tex`、`latex/cv.tex` | 能复现正文中的关键判断，计算基准无歧义。 |
| 06-3.3 动态演示设计 | 把正文中的过程、变化或迭代拆成可观察的中间状态，保持其他量不变。 | `modules/A.json` 的 `a-choice`、`modules/B.json` 的 `b-definition` | 每个状态对应正文结论，复位和边界状态明确。 |
| 06-3.4 E 专项可视化教学 | 围绕正文中的抽象关系设计静态或动态视觉表达，复用已有符号和数值。 | `modules/A.json` 的 `a-choice`、`modules/B.json` 的 `b-definition` | 图形解释主线难点，标注与 C 公式一致，不引入新设定。 |
| 06-6 整体教学创作与页面编排 | 按 A → B → C 的真实锚点连读，插入图示和必要公式，保留 C 独立查阅。 | A：`a-choice` → `a-procedure`；B：`b-definition` → `b-split` → `b-risk`；C：`c-notation` → `c-validation` → `c-kfold` → `c-example` → `formula-validation-risk` → `formula-argmin` → `formula-cv` | 连读无重复开场、例子突换或依赖未制作资源的断点，图文过渡自然。 |
| T18B 专属计算与交互实现 | 实现正文过程对应的计算、状态变化、复位和边界反馈。 | 06-3.2、06-3.3 以及 `modules/B.json` 的 `b-definition` | 输出与公式源码及正文数值一致，异常输入有明确反馈。 |
