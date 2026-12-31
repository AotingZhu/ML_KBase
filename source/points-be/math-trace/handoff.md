# math-trace｜矩阵迹

## 一、已有成果与教学主线

核心问题是把方阵主对角线的总贡献汇总为一个标量。主例是 (\operatorname{tr}(\operatorname{diag}(2,3))=5)，再以协方差矩阵的迹表示总方差。B 解释线性性、循环不变性、特征值和、Frobenius 范数关系，并提醒迹只允许循环移动因子，不能任意交换。

## 二、建议阅读顺序与公式位置

1. A：`a-diagonal` → `a-variance` → `a-judgment`
2. B：`b-definition` → `b-cyclic` → `b-eigen` → `b-ml`
3. C：`modules/C.json` blocks[0]（文本块，原锚点为 `c-definition`）→ blocks[1]（公式块，原锚点同为 `c-definition`，对应 `latex/trace-definition.tex`）→ `c-definition-note` → `c-cyclic`（`latex/trace-cyclic.tex`）→ `c-cyclic-note` → `c-quadratic`（`latex/trace-quadratic.tex`）→ `c-quadratic-note` → `c-frobenius`（`latex/trace-frobenius.tex`）→ `c-frobenius-note`

## 三、逐图衔接

- **A，`a-diagonal` 前后**：制作方阵主对角线高亮图，保持 diag(2,3) 并标出迹为 5。下一段进入总方差解释。
- **B，`b-cyclic` 后**：制作合法循环移动与非法任意交换的乘积顺序对照，标明矩阵尺寸。
- **B，`b-eigen` 后**：制作特征值和、总方差、Frobenius 范数平方的关系图，强调迹只保留总量。
- **暂无已制作图片**。静态图由 06-3.4、06-6 负责，T18B 可加入矩阵输入反馈。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导迹的线性性、循环性质、二次型和 Frobenius 恒等式 | C 四个公式 | 说明方阵和乘积尺寸条件 |
| 06-3.2 | 固定 diag(2,3)、协方差矩阵和矩阵尺寸 | A：`a-diagonal`、`a-variance` | 迹、总方差和元素平方和可复算 |
| 06-3.3 | 设计矩阵元素变化时迹与特征值和的动态状态 | B：`b-eigen` | 保持循环恒等式和尺寸合法 |
| 06-3.4 | 制作主对角线、循环乘积和总方差素材 | A：`a-diagonal`、B：`b-cyclic` | 图中不把迹误画成所有元素之和 |
| 06-4 | 验证迹、二次型和 Frobenius 范数计算 | 四份 latex | 输入矩阵后输出与公式一致 |
| 06-5 | 比较迹、行列式、特征值和总方差 | B：`b-eigen`、`b-ml` | 说明迹只给特征值总和，不能替代谱信息 |
| 06-6 | 连读 A `a-diagonal` 至 B `b-ml`，主对角线图后解释总量含义并保留 C 独立查阅 | A/B/C 全部锚点 | 循环性质、尺寸和公式位置均可核对 |
| T18B | 实现迹、循环乘积和二次型反馈 | `latex/trace-cyclic.tex`、`trace-quadratic.tex` | 仅在矩阵尺寸合法时计算并给出结果 |
