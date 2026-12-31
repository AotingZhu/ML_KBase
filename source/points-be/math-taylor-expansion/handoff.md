# math-taylor-expansion｜泰勒展开

## 一、已有成果与教学主线

核心问题是如何在指定展开点附近用多项式近似函数。主例是 (e^x) 在 (a=0) 附近的 (1+x+x^2/2)，强调函数值、斜率和曲率逐阶匹配。主线从局部近似进入一般公式、二阶多元形式和拉格朗日余项。关键条件是展开点、邻域、可用阶导数和截断误差，不能把有限阶近似当成全域恒等式。

## 二、建议阅读顺序与公式位置

1. A：`a-local` → `a-example` → `a-judgment`
2. B：`b-definition` → `b-mechanism` → `b-ml` → `b-boundary`
3. C：`c-one` → `c-general`（`latex/taylor-general.tex`）→ `c-general-note` → `c-second`（`latex/taylor-second-order.tex`）→ `c-second-note` → `c-remainder`（`latex/taylor-remainder.tex`）→ `c-remainder-note`

## 三、逐图衔接

- **A，`a-local` 前后**：制作函数曲线、展开点和切线，保持同一展开点 a。下一段增加二次项说明曲率修正。
- **A，`a-example` 后**：制作 (e^x) 与一阶、二阶截断在 (x=0.1) 附近的对照，标出局部误差。
- **B，`b-mechanism` 后**：制作一阶、二阶、三阶近似随距离展开点增加的误差曲线。
- **暂无已制作图片**。06-3.4 负责静态近似图，T18B 可实现展开阶数和位置变化。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导一般泰勒式、二阶多元展开和余项 | C 三个公式 | 说明阶乘、Hessian、ξ 与适用条件 |
| 06-3.2 | 固定 (e^x)、a=0、x=0.1 和截断阶数 | A：`a-example` | 各阶近似值和误差可复算 |
| 06-3.3 | 设计展开点、阶数和距离变化的动态状态 | B：`b-mechanism` | 展开点移动时误差和曲线同步 |
| 06-3.4 | 制作切线、曲率和误差对照素材 | A：`a-local`、`a-example` | 图中保持同一函数、展开点和数值 |
| 06-4 | 验证一阶、二阶近似与余项估计 | 三份 latex | 近似值和误差界相互一致 |
| 06-5 | 比较线性化、二阶模型、幂级数和插值 | B：`b-ml`、`b-boundary` | 说明局部性、收敛半径和使用边界 |
| 06-6 | 连读 A `a-local` 至 B `b-boundary`，在 e^x 数值例后插图并保留 C 独立查阅 | A/B/C 全部锚点 | 明确近似、等式和余项的区别 |
| T18B | 实现展开点、阶数和误差的交互 | `latex/taylor-general.tex`、`taylor-remainder.tex` | 调整参数后近似曲线与误差反馈正确 |

