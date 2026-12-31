# opt-regularization-path · 正则化路径 · 06-2 交接

## 已完成

`opt-regularization-path`

同一批数据上，系数何时离开零？固定无截距的正交设计和损失尺度，沿 λ 从 4 降到 0 追踪 Lasso 的两个系数。投影为 (3,−1)，第二项在 λ＝1 时仍为零。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、下表列出的公式源码及本文件。普通图已完成教学设计，尚待 06-6 制作。

## 正文与公式

A、B 连读顺序为 `a-switch` → `a-toll` → `b-path` → `b-threshold` → `a-read` → `b-choice`。

按下表在相应段落提供公式查阅入口，C 可单独展开，顺序为 `c-setup` → `c-path` → `c-loss` → `c-orthogonal` → `c-split` → `c-shrink` → `c-check`。

| 正文位置 | C 公式锚点 | 源码 |
|---|---|---|
| `b-path`、`b-choice` | `c-path` | `latex/path.tex` |
| `b-threshold` | `c-orthogonal` | `latex/orthogonal.tex` |
| `a-toll`、`b-threshold`、`a-read` | `c-shrink` | `latex/shrink.tex` |

## 图文衔接

**两条系数线**（B，放在 b-threshold 与 a-read 之间）。横轴从左向右标 λ＝4、3、2、1、0.5、0，明确标注递减，按数值比例布点。纵轴为有符号系数，画出第一项 0、0、1、2、2.5、3 和第二项 0、0、0、0、−0.5、−1。共线段用双色线型区分。引导先找两个折点，再由 a-read 核对第二项何时为负。

## 后续工作

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导分坐标解 | c-orthogonal、c-shrink 及 c-path 的损失尺度 | 展开平方并分正、负、零讨论，说明等号处为何取零 |
| 06-3.2 | 给出强度与系数对照 | c-shrink，固定 z，两条系数线的六个取值 | 输出有符号数对，核对 λ＝3 和 1 两个临界点 |
| 06-4 | 验证路径与选模的区别 | b-choice，取 X 两列为 (1,1)ᵀ、(1,−1)ᵀ，y＝(2,4)ᵀ | 关闭截距，复现 a-read，另用独立验证样本比较，不以系数大小选模 |
| 06-5 | 比较平方惩罚与绝对值惩罚 | b-threshold，改用 λ 乘系数平方和的一半 | 同一正交设计下给出 z 除以 1＋λ，说明有限强度下非零项的差异 |
| 06-6 | 制作两条系数线并串联读数 | b-threshold → a-read → b-choice，采用 06-3.2 结果 | 突出 λ＝1 时仍为零，图后返回两份报告，C 收起也能读懂方向及限制 |
