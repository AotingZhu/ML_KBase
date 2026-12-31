# ml-hinge-loss｜合页损失 · 06-2 交接

> 读取基准：`main` @ `7b678603a8e144a9f28c0d03f8df149e71466105`

## 一、已有成果与教学主线

本点已核实 `modules/A.json`、`modules/B.json`、`modules/C.json`。本文件只交接现有内容，不改写原模块。

- **核心问题与切入**　A 从 `a-margin` 开始，原文切入为“二分类模型先给样本一个实数分数。真实类别 y=+1 时，分数 2 表示分在正确一侧且有余量，分数 0.3 虽然方向正确却离边界太近，分数 −1 则分错。合页损失把这三种情况放在同一条规则中。”。
- **机制承接**　B 从 `b-definition` 解释“合页损失为 ℓ(y,s)=max(0,1−ys)。y∈{−1,+1} 是真实类别，s=f(x) 是模型分数，ys 是带符号间隔。间隔至少为 1 时损失为 0，不足 1 时按缺口线性惩罚。”。
- **结论与判断**　连读至 B 的 `b-limit`，应回到正文判断“合页损失在间隔 1 处不可导，但它是凸函数，可以用次梯度优化。它依赖二分类标签采用 ±1 编码，标签为 0/1 时必须先转换或更换损失。”。
- **保持一致**　主线中的符号、数值、单位和成立条件以 A/B/C 原文及下列公式源码为准，不在后续步骤中自行替换。

## 二、建议阅读顺序与公式位置

**A、B 正文顺序**　A：`a-margin` → `a-judge`；B：`b-definition` → `b-mechanism` → `b-limit`。建议先完成 A 的现象或问题，再进入 B 的定义、机制和条件，必要时回到 A 的最后判断核对结论。

**C 独立查阅顺序**　`c-margin` → `c-piecewise` → `c-average` → `c-example` → `formula-definition` → `formula-piecewise` → `formula-average`。

| 主线引用位置 | 公式锚点 | 本点源码 | 阅读目的 |
| --- | --- | --- | --- |
| `b-definition` 后 | `formula-definition` | `latex/definition.tex` | 就地解释公式，核对符号、维度、条件与正文判断 |
| `b-definition` 后 | `formula-piecewise` | `latex/piecewise.tex` | 就地解释公式，核对符号、维度、条件与正文判断 |
| `b-definition` 后 | `formula-average` | `latex/average.tex` | 就地解释公式，核对符号、维度、条件与正文判断 |

## 三、逐图衔接

### 主线现象图

- **位置**　模块 A 的 `a-margin` 后，衔接到 `a-judge`。
- **要解决的问题**　把“二分类模型先给样本一个实数分数。真实类别 y=+1 时，分数 2 表示分在正确一侧且有余量，分数 0.3 虽然方向正确却离边界太近，分数 −1 则分错。合页损失把这三种情况放在同一条规则中。”中的对象关系变成可观察关系。
- **对象与标注**　严格复用该段已经出现的对象、符号、数值和单位，不新增样本或参数。
- **观察结论**　读者应能复述该段最后的判断，并在下一段 B 的 `b-definition` 看到机制解释。
- **接手步骤**　待 06-3.4 设计图稿，06-6 结合实际图稿调整插入位置和过渡文字。

### 机制或公式图

- **位置**　模块 B 的 `b-definition` 后，接近 C 的 `formula-definition` 公式解释处。
- **要解决的问题**　说明“合页损失为 ℓ(y,s)=max(0,1−ys)。y∈{−1,+1} 是真实类别，s=f(x) 是模型分数，ys 是带符号间隔。间隔至少为 1 时损失为 0，不足 1 时按缺口线性惩罚。”中的关键机制如何产生结果。
- **对象与标注**　沿用 B/C 中已出现的变量、关系和条件。公式标注直接引用 `latex/` 源码，不在图中另造记号。
- **观察结论**　图后应能回答 B 段提出的机制问题，再承接 C 的逐项说明。
- **接手步骤**　待 06-3.4 与 06-6 完成；当前仓库未核实到已制作图片路径。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
| --- | --- | --- | --- |
| 06-3.1 数学推导 D | 从 C 中的首个公式到末个公式补齐完整推导，标出定义、变形和成立条件。 | `modules/C.json` 的 `c-margin` → `c-piecewise` → `c-average` → `c-example` → `formula-definition` → `formula-piecewise` → `formula-average`，以及 `latex/definition.tex`、`latex/piecewise.tex`、`latex/average.tex` | 推导结果与公式源码逐项一致，符号和条件可复核。 |
| 06-3.2 参数定义与计算基准 | 固定正文出现的输入、参数、维度、单位和数值，做一次独立代入核对。 | `modules/C.json` 与 `latex/definition.tex`、`latex/piecewise.tex`、`latex/average.tex` | 能复现正文中的关键判断，计算基准无歧义。 |
| 06-3.3 动态演示设计 | 把正文中的过程、变化或迭代拆成可观察的中间状态，保持其他量不变。 | `modules/A.json` 的 `a-margin`、`modules/B.json` 的 `b-definition` | 每个状态对应正文结论，复位和边界状态明确。 |
| 06-3.4 E 专项可视化教学 | 围绕正文中的抽象关系设计静态或动态视觉表达，复用已有符号和数值。 | `modules/A.json` 的 `a-margin`、`modules/B.json` 的 `b-definition` | 图形解释主线难点，标注与 C 公式一致，不引入新设定。 |
| 06-6 整体教学创作与页面编排 | 按 A → B → C 的真实锚点连读，插入图示和必要公式，保留 C 独立查阅。 | A：`a-margin` → `a-judge`；B：`b-definition` → `b-mechanism` → `b-limit`；C：`c-margin` → `c-piecewise` → `c-average` → `c-example` → `formula-definition` → `formula-piecewise` → `formula-average` | 连读无重复开场、例子突换或依赖未制作资源的断点，图文过渡自然。 |
| T18B 专属计算与交互实现 | 实现正文过程对应的计算、状态变化、复位和边界反馈。 | 06-3.2、06-3.3 以及 `modules/B.json` 的 `b-definition` | 输出与公式源码及正文数值一致，异常输入有明确反馈。 |
