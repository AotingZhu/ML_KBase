# math-pseudoinverse｜Moore–Penrose 伪逆

## 一、已有成果与教学主线

核心问题是矩阵不可逆或方程不能精确满足时，如何得到有明确选择规则的解。主例是带噪声的 (Ax\approx b)，先说明 (A^+b) 使残差最小，再说明在多个最小二乘解中选择二范数最小者。B 通过四个 Penrose 条件和 SVD 解释唯一性、满秩特例及小奇异值的数值风险。关键条件包括矩阵尺寸、非零奇异值取倒数、零奇异值保持为零。

## 二、建议阅读顺序与公式位置

1. A：`a-problem` → `a-example` → `a-judgment`
2. B：`b-definition` → `b-svd` → `b-solutions` → `b-boundary`
3. C：`c-conditions` → `c-penrose`（`latex/penrose-conditions.tex`）→ `c-penrose-note` → `c-svd`（`latex/pseudoinverse-svd.tex`）→ `c-svd-note` → `c-least-squares`（`latex/pseudoinverse-solution.tex`）→ `c-least-squares-note`

## 三、逐图衔接

- **A，`a-example` 前后**：制作观测向量 b、列空间投影 (AA^+b) 和解 (A^+b) 的关系图，区分拟合输出与参数解。
- **B，`b-svd` 后**：制作奇异值倒数处理图，标出非零奇异值取倒数、零奇异值保留零以及小奇异值可能放大噪声。
- **B，`b-solutions` 后**：制作过定、欠定和满秩方阵三种分支对照。图后承接满列秩和满行秩公式。
- **暂无已制作图片**。图名、资源和交互实现交给 06-3.4、T18B、06-6。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导 Penrose 条件与 SVD 伪逆，并说明最小二乘/最小范数结论 | C 三个公式 | 矩阵尺寸、零奇异值处理和解集条件明确 |
| 06-3.2 | 固定 A、b、奇异值及阈值，核对 (A^+b) | B：`b-svd`、`b-solutions` | 可复算拟合残差和最小范数 |
| 06-3.3 | 设计奇异值阈值变化时解和残差的动态状态 | B：`b-boundary` | 小奇异值截断的影响可观察 |
| 06-3.4 | 制作列空间投影和 SVD 三元组素材 | A：`a-example`、B：`b-svd` | 图中区分输入空间、输出空间和参数解 |
| 06-4 | 验证伪逆、最小二乘和 Penrose 条件 | 三份 latex | 四个条件、残差和最小范数检查通过 |
| 06-5 | 比较普通逆、伪逆、正则化和截断伪逆 | A：`a-judgment`、B：`b-boundary` | 明确适用条件和噪声放大局限 |
| 06-6 | 连读 A `a-problem` 至 B `b-boundary`，图后解释投影与最小范数，并保留 C 独立查阅 | A/B/C 全部锚点 | 不把伪逆描述成总能精确求解 |
| T18B | 实现 SVD 伪逆、阈值和解的反馈 | `latex/pseudoinverse-svd.tex`、`pseudoinverse-solution.tex` | 阈值变化后解、残差和奇异值状态一致 |

