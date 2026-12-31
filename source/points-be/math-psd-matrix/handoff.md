# math-psd-matrix｜半正定矩阵

## 一、已有成果与教学主线

核心问题是判断一个对称矩阵是否在所有方向上产生非负二次型。主例是协方差矩阵，(x^\top\Sigma x) 表示线性组合的方差，因此不能为负。主线从“能量”直觉进入半正定定义，再用谱分解和 Gram 表示说明特征值非负与 (B^\top B) 的来源。关键边界是半正定允许零特征值，不能据此推出可逆、唯一解或严格凸。

## 二、建议阅读顺序与公式位置

1. A：`a-energy` → `a-example` → `a-judgment`
2. B：`b-definition` → `b-eigen` → `b-gram` → `b-boundary`
3. C：`c-definition` → `c-definition-form`（`latex/psd-definition.tex`）→ `c-definition-note` → `c-eigendecomp`（`latex/psd-eigendecomposition.tex`）→ `c-eigendecomp-note` → `c-gram`（`latex/gram-psd.tex`）→ `c-gram-note`

## 三、逐图衔接

- **A，`a-energy` 前后**：制作二维单位圆上的 (x) 与二次型值示意，突出不同方向的能量非负。下一段用协方差例子解释零值方向。
- **B，`b-eigen` 后**：制作特征向量方向上的二次型权重图，标注非负特征值与可能的零特征值。
- **B，`b-gram` 后**：制作 (x\mapsto Bx\mapsto\|Bx\|^2) 的流程图，强调平方范数保证非负。
- **暂无已制作图片**。06-3.4 负责静态曲率和谱示意，06-6 负责嵌入和过渡。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导二次型定义、谱分解判据和 Gram 半正定性 | C 三个公式 | 对称性、特征值非负和零空间条件完整 |
| 06-3.2 | 固定对称矩阵、向量维度和特征值样例 | A：`a-example`、B：`b-eigen` | 每个方向的二次型值可复算 |
| 06-3.3 | 设计旋转 x 时二次型和零方向的动态观察 | A：`a-energy` | 旋转过程中保持矩阵不变，显示能量变化 |
| 06-3.4 | 制作半正定、正定和不定矩阵的几何对照 | B：`b-boundary` | 图中明确零方向与负曲率的差异 |
| 06-4 | 验证特征值判定与 (B^\top B) 构造 | C：`c-eigendecomp`、`c-gram` | 数值判定与二次型逐点一致 |
| 06-5 | 比较半正定、正定、奇异和凸性 | B：`b-boundary` | 不把半正定误判为可逆或严格凸 |
| 06-6 | 连读 A `a-energy` 至 B `b-boundary`，图后解释“半”的含义并保留 C 独立查阅 | A/B/C 全部锚点 | 读者能区分非负与严格为正 |
| T18B | 实现矩阵特征值、二次型和 Gram 检验 | 三份 latex | 输入矩阵后给出 PSD、PD 或非 PSD 反馈及依据 |

