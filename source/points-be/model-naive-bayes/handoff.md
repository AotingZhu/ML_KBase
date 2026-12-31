# 朴素贝叶斯（model-naive-bayes） · 06-2 交接

## 本轮已完成

看到“优惠”和链接，是否足以把普通邮件的先验优势翻转？用 20 封推广、60 封普通邮件估计先验与两项伯努利参数。推广组两项分别出现 16、12 次，普通组 12、18 次。假设给定类别后特征独立，演算不加平滑。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/`、`handoff.md`。公式源码见下表。普通配图尚待制作。

## 建议阅读顺序

`a-inbox` → `a-scale` → `b-update` → `b-naive` → `a-absence` → `b-train` → `b-copy`

在下列正文段落就近引用 C 中的公式，避免重复排印。

| 正文锚点 | 公式锚点 | 源码 | 随式说明 |
|---|---|---|---|
| `b-update` | `formula-bayes` | `latex/bayes.tex` | `c-bayes` |
| `b-naive` | `formula-binary` | `latex/binary.tex` | `c-binary` |
| `b-train` | `formula-estimates` | `latex/estimates.tex` | `c-estimates` |

C 独立查阅顺序为 `formula-bayes` → `c-bayes` → `formula-binary` → `c-binary` → `formula-estimates` → `c-estimates`。

## 普通配图设计

### 《同一封邮件的三种记录》 · B 模块

由 06-6 放在 `b-naive` 之后、`a-absence` 之前。从已见“优惠”的 4∶3 分出有链接、确认无链接、未采集三行，分别标出乘 2、乘 4/7、乘 1 及对应 8∶3、16∶21、4∶3。注明第三行的缺失可忽略假设。

先看哪一行的推广机会低于普通，再接下段解释为何未知不能填零。

## 后续工作与验收

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 相除两类后验，先按概率乘法法则展开两个特征，再使用类内条件独立。 | `formula-bayes`、`formula-binary` | 明确公共分母何时消去，哪些条件概率被简化。 |
| 06-4 | 按两组统计量计算新样本三种链接状态，为未知值单设观测掩码。 | `formula-estimates`、`a-absence` | 依次得到推广概率 8/11、16/37、4/7，未知字段不作负例。 |
| 06-5 | 对照复制列前后的结果与真实联合事件，说明相关特征重复计权。 | `b-copy`、`b-naive` | 分类保持推广，估计概率变为 32/35，指出需另查校准。 |
| 06-6 | 制作并嵌入《同一封邮件的三种记录》，按上表关联公式，融合正文并保留 C 独立入口。 | `b-naive` 之后、`a-absence` 之前 | 先看哪一行的推广机会低于普通，再接下段解释为何未知不能填零。 隐去模块标题连读，收起数学说明后仍能完成判断。 |
