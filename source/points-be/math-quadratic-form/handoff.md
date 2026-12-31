# math-quadratic-form｜二次型

## 一、已有成果与教学主线

核心问题是理解 (x^\top Ax) 如何把方向映射为带权标量。主线以 (A=I) 的平方长度和二维等值线为入口，再解释非对角元素产生的交叉项、反对称部分不影响二次型，以及特征方向和优化曲率。关键条件是矩阵与向量形状匹配，符号由对称部分的特征值决定。

## 二、建议阅读顺序与公式位置

1. A：`a-energy` → `a-ellipse` → `a-judgment`
2. B：`b-definition` → `b-cross` → `b-optimization` → `b-boundary`
3. C：`modules/C.json` blocks[0]（文本块，原锚点为 `c-form`）→ blocks[1]（公式块，原锚点同为 `c-form`，对应 `latex/quadratic-form.tex`）→ `c-form-note` → `c-symmetric`（`latex/symmetric-part.tex`）→ `c-symmetric-note` → `c-gradient`（`latex/quadratic-gradient.tex`）→ `c-gradient-note` → `c-eigen`（`latex/quadratic-eigen.tex`）→ `c-eigen-note`

## 三、逐图衔接

- **A，`a-ellipse` 前后**：制作二维等值线，保持一个正定矩阵，标出特征方向和长短轴。下一段解释交叉项与旋转坐标。
- **B，`b-cross` 后**：制作含交叉项与对角化后的坐标对照，读者应观察到旋转后交叉项消失。
- **B，`b-optimization` 后**：制作正定、半正定和不定二次目标的曲率对照。
- **暂无已制作图片**。06-3.4 负责静态等值线和曲率素材，06-6 负责图文嵌入。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导对称部分恒等式、梯度和特征分解 | C 四个公式 | 说明一般 A 与对称 A 的梯度差异 |
| 06-3.2 | 固定二维矩阵、向量和特征值，核对二次型与梯度 | A：`a-ellipse`、B：`b-cross` | 交叉项系数、曲率和梯度可复算 |
| 06-3.3 | 设计沿不同方向移动 x 时等值线和目标值变化 | A：`a-energy` | 中心、特征方向和曲率保持一致 |
| 06-3.4 | 制作等值线、特征方向及三种曲率对照 | B：`b-optimization`、`b-boundary` | 图中正确区分凸、平坦和鞍点 |
| 06-4 | 验证二次型、梯度和 Hessian 的数值关系 | C：`c-gradient` | 数值梯度与公式一致 |
| 06-5 | 比较二次型、平方范数、正定性和 Hessian | B：`b-optimization` | 明确符号判断与唯一极小点条件 |
| 06-6 | 连读 A `a-energy` 至 B `b-boundary`，等值线之后解释交叉项，再保留 C 独立查阅 | A/B/C 全部锚点 | 避免把任意矩阵的二次型直接当作对称矩阵 |
| T18B | 实现二次型、梯度和方向扫描反馈 | 四份 latex | 方向改变时目标值、梯度和等值线同步 |

