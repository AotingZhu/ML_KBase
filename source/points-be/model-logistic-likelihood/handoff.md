# 逻辑回归对数似然（model-logistic-likelihood） · 06-2 交接

## 本轮已完成

分类结果一模一样，训练为何偏好其中一组参数？固定三件包裹的外观警示数 x=(0,1,2)，破损标签 y=(0,1,0)。两条曲线均过 (1,0.5)，斜率参数分别为 ln 4 和 ln 1.5。给定特征后观测条件独立，不加惩罚。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/`、`handoff.md`。公式源码见下表。普通配图尚待制作。

## 建议阅读顺序

`a-tie` → `a-ticket` → `b-product` → `b-likelihood` → `b-log` → `a-balance` → `b-fit`

在下列正文段落就近引用 C 中的公式，避免重复排印。

| 正文锚点 | 公式锚点 | 源码 | 随式说明 |
|---|---|---|---|
| `a-ticket` | `formula-bernoulli` | `latex/bernoulli.tex` | `c-bernoulli` |
| `b-product` | `formula-likelihood` | `latex/likelihood.tex` | `c-likelihood` |
| `b-fit` | `formula-loglik` | `latex/loglik.tex` | `c-loglik` |

C 独立查阅顺序为 `formula-bernoulli` → `c-bernoulli` → `formula-likelihood` → `c-likelihood` → `formula-loglik` → `c-loglik`。

## 普通配图设计

### 《开箱后读哪格》 · A 模块

由 06-6 放在 `a-ticket` 之后、`b-product` 之前。将甲乙分栏，每行对应同一包裹，列出破损和完好两格互补概率。沿完好、破损、完好框选三格，框下用乘号串联，标出 0.08 和 0.12。

核对最后一行选中 0.2 与 0.4，再由下一段解释何时可以相乘。

## 后续工作与验收

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从伯努利质量函数推到分数形式的对数似然，分别代入两个标签。 | `formula-bernoulli`、`formula-likelihood`、`formula-loglik` | 指出乘积依赖条件独立，化简后标签为零的项仍随分数改变。 |
| 06-4 | 按两组权重与对应截距复算，用稳定的对数加法处理极端分数。 | `b-log`、`a-balance`、`formula-loglik` | 原数据得到 −2.5257 和 −2.1203，末标签翻转后甲占优，分数 1000、标签 0 时贡献约 −1000。 |
| 06-5 | 比较准确率、对数似然与加惩罚目标，区分候选排序和全局最优。 | `b-fit`、`b-likelihood` | 展示准确率同为 2/3，说明加惩罚后权重大小也影响排序。 |
| 06-6 | 制作并嵌入《开箱后读哪格》，按上表关联公式，融合正文并保留 C 独立入口。 | `a-ticket` 之后、`b-product` 之前 | 核对最后一行选中 0.2 与 0.4，再由下一段解释何时可以相乘。 隐去模块标题连读，收起数学说明后仍能完成判断。 |
