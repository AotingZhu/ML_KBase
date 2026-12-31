# 指数族分布（stat-exponential-family） · 06-2 交接

## 本轮已完成

同样是十次点击记录，换一个点击率假设时，为什么只用重看点击总数？

十次独立同率伯努利试验，序列 1010001000 与 0000000111，n=10、s=3。以计数测度为基准，0<p<1，自然对数。扩展到泊松计数。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/`、`handoff.md`。普通配图已完成设计，尚未制图。

## 建议阅读顺序

隐藏模块标题后依次阅读 `a-log` → `b-product` → `a-receipt` → `b-split` → `b-family` → `a-when`。

| 正文引用位置 | C 公式锚点 | 源码 |
|---|---|---|
| `b-family` | `c-family` | `latex/family.tex` |
| `b-split` | `c-bernoulli` | `latex/bernoulli.tex` |
| `b-product` | `c-joint` | `latex/joint.tex` |
| `b-family` | `c-poisson` | `latex/poisson.tex` |

C 单独展开时按 `c-family` → `c-family-note` → `c-bernoulli` → `c-bernoulli-note` → `c-joint` → `c-joint-note` → `c-poisson` → `c-poisson-note` 阅读，每式紧跟释义。

## 普通配图 · 一条序列的两种账法

B 模块，放在 `b-split` 之后、`b-family` 之前。由 06-6 制作。

差价从哪里来？画十格原序列，点亮第1、3、7格。第二行十格都填ln(1−p)，第三行只在点亮格加η。右侧分别汇总为10ln(1−p)和3η。

上下对齐一个点击格和一个未点击格，核对两种计价的合计。指出底行差价只需统计出现次数，再引出一般形式。

## 分步待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.1 | 从伯努利质量式分离自然参数与归一项，再推广到独立样本 | c-bernoulli、c-joint，固定n | 写出ln(1−p)=−A(η)，解释似然中如何只通过s使用序列。 |
| 06-4 | 对两条记录分别计算直接连乘与自然参数形式的对数似然 | a-log、c-joint，取p为0.2及0.4 | 同一p下序列结果相同，两式数值一致，p=0.4的指定序列概率0.0017915904。 |
| 06-5 | 比较共同参数与分组参数下的充分统计量 | a-when，按前3次和后7次分组 | 两组点击数分别为(2,1)与(0,3)，举出分组率不等时相同总数产生不同似然的例子。 |
| 06-6 | 制作并嵌入「一条序列的两种账法」，补上读图引导，按上表就地引用公式，保留 C 独立入口 | `b-split` → `b-family`，按第二节连读 | 图中3η与十项基准合计等于3η−10A(η)，不把120种排列乘进指定序列。 |
