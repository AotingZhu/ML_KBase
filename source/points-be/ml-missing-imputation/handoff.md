# ml-missing-imputation · 缺失值填补

## 一、已有成果与教学主线

未填收入与真实零值说明语义区别，年龄例说明中位数和分组策略。训练观测值决定 qⱼ，r=1 表示观测，M=1 表示缺失。保留缺失信息，不声称恢复真值。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-missing` → A `a-judge` → B `b-definition` → B `b-mechanism` → B `b-condition`

数学基础从 C `c-notation` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `formula-median` | `latex/median.tex` | B `b-definition`，只取训练折观测值 |
| C `formula-indicator` | `latex/indicator.tex` | B `b-mechanism`，指示量与观测掩码互补 |
| C `formula-impute` | `latex/impute.tex` | B `b-mechanism`，按掩码选择替代值 |

## 三、逐图衔接

**《两个零能否区分》**（待 06-6 制作）放在 B `b-definition` 之后。画原值为 0 和缺失的两行，分别标 (r,M)=(1,0)、(0,1)，输出 0 与 qⱼ。用单向箭头从训练折传递 qⱼ。观察填补值相同仍可区分来源。

接到 B `b-mechanism`，说明何时需要缺失指示列和分组统计。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.2 | 保留观测零，缺失分支用训练中位数替换 | B `b-mechanism`、C `formula-indicator`、C `formula-median`、C `formula-impute` | 原值与掩码成对核对。公式按条件选择理解，程序勿直接将 NaN 乘零。验证折不重估中位数。将核对结果交给 06-6。 |
| 06-4 | 验证按训练折拟合、对验证折应用的掩码流程 | B `b-definition`、C `formula-indicator`、C `formula-median`、C `formula-impute` | 更新验证值不能改变已有 qⱼ。输出保留原观测和缺失指示，避免整表拟合。 |
| 06-6 | 制作并嵌入《两个零能否区分》，按第二节穿插公式，保留 C 独立入口 | B `b-definition` → B `b-mechanism`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出填补值相同仍可区分来源。 |
