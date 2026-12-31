# math-svd｜奇异值分解

## 一、已有成果与教学主线

核心问题是把任意矩阵拆成输入正交方向、非负伸缩量和输出正交方向。主线从“旋转—拉伸—再旋转”直觉进入 (A=U\Sigma V^\top)，再解释 (Av_i=\sigma_i u_i)、秩、低秩近似和重复奇异值时的非唯一性。关键符号为 U、Σ、V、(u_i,v_i,\sigma_i)，必须区分奇异值与特征值。

## 二、建议阅读顺序与公式位置

1. A：`a-transform` → `a-compression` → `a-judgment`
2. B：`b-definition` → `b-geometry` → `b-uses` → `b-boundary`
3. C：`c-shape` → `c-svd`（`latex/svd-factorization.tex`）→ `c-svd-note` → `c-action`（`latex/svd-action.tex`）→ `c-action-note` → `c-rank`（`latex/svd-rank.tex`）→ `c-rank-note`

## 三、逐图衔接

- **A，`a-transform` 前后**：制作单位圆经 Vᵀ、Σ、U 变换的三阶段图，固定矩阵尺寸和奇异值。
- **B，`b-geometry` 后**：制作 (v_i\mapsto\sigma_i u_i) 的对应关系，标出零奇异值方向。
- **B，`b-uses` 后**：制作奇异值谱及截断近似 (A_k) 的对照，说明压缩和信息损失。
- **暂无已制作图片**。图形与动态过程分别交给 06-3.4、06-3.3、T18B。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导 SVD 分解、作用关系和截断表达式 | C 三个公式 | 矩阵尺寸和正交条件正确 |
| 06-3.2 | 固定 m、n、奇异值和截断 k，核对重构 | C：`c-shape`、`c-rank` | (A_k) 的秩和重构误差可复算 |
| 06-3.3 | 设计旋转、奇异值和截断 k 的动态演示 | A：`a-transform`、B：`b-uses` | 中间状态显示 Vᵀ、Σ、U 的顺序 |
| 06-3.4 | 制作奇异方向、谱图和低秩近似素材 | B：`b-geometry`、`b-uses` | 奇异值与向量标注不混淆 |
| 06-4 | 实现 SVD 重构、秩和截断近似 | 三份 latex | 重构矩阵与输入一致，截断误差可报告 |
| 06-5 | 比较 SVD、特征分解、PCA 和低秩近似 | B：`b-geometry`、`b-uses` | 说明适用矩阵类型和目标差异 |
| 06-6 | 连读 A `a-transform` 至 B `b-boundary`，在三阶段变换处插图并保留 C 独立查阅 | A/B/C 全部锚点 | 不把奇异值写成特征值，尺寸说明不丢失 |
| T18B | 实现奇异值、方向和截断 k 的交互反馈 | `latex/svd-factorization.tex`、`svd-action.tex` | 调整 k 后重构和误差同步更新 |

