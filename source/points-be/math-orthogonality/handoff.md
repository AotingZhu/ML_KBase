# math-orthogonality｜正交性

## 一、已有成果与教学主线

核心问题是判断两个方向是否互相贡献。主例为 (u=(1,0))、(v=(0,2))，以内积 (u^\top v=0) 说明 v 没有沿 u 的分量。主线从几何直角进入内积定义，再说明投影系数、勾股关系和正交归一的区别。关键条件是向量维度相同，零向量虽与所有向量正交但不是正交归一向量。B 还提醒更换内积后正交判断也会改变。

## 二、建议阅读顺序与公式位置

1. A：`a-problem` → `a-analogy` → `a-judgment`
2. B：`b-definition` → `b-mechanism` → `b-pythagoras` → `b-ml`
3. C：`c-intro` → `c-inner`（`latex/inner-product.tex`）→ `c-inner-note` → `c-projection-coefficient`（`latex/projection-coefficient.tex`）→ `c-projection-coefficient-note` → `c-pythagorean`（`latex/orthogonal-pythagorean.tex`）→ `c-pythagorean-note`

## 三、逐图衔接

- **A，`a-problem` 前后**：制作水平向量 (u=(1,0)) 和竖直向量 (v=(0,2)) 的坐标图，标出直角和内积为零。下一段转入“垂直”必须依赖内积。
- **B，`b-mechanism` 后**：制作 v 在 u 方向上的投影为零的示意，并用一个非正交向量作对照。读者应看到投影系数为零，而不是误以为向量本身为零。
- **暂无已制作图片**。06-3.4 接手静态几何图，T18B 可选做角度或内积变化演示。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从内积定义推导投影系数与正交勾股关系 | C：`c-inner`、`c-projection-coefficient`、`c-pythagorean` | 标明 (u
e0) 和维度条件 |
| 06-3.2 | 固定二维向量并核对内积、范数和角度计算 | A：`a-problem`，C：`c-intro` | (u^\top v=0) 与正交结论可复算 |
| 06-3.3 | 设计旋转 v 时内积、投影系数和夹角的变化 | B：`b-mechanism` | 旋转过程中零点和符号变化可观察 |
| 06-3.4 | 制作正交、非正交和正交归一三组对照图 | A：`a-analogy`、B：`b-pythagoras` | 图中区分直角、单位长度和投影 |
| 06-4 | 验证内积、投影系数和勾股恒等式 | C 三份公式 | 输入向量后输出与公式一致 |
| 06-5 | 比较正交、线性无关、正交归一和独立性 | A：`a-judgment`、B：`b-pythagoras` | 明确正交非零向量必线性无关的条件 |
| 06-6 | 连读 A `a-problem` 到 B `b-ml`，图后立即解释投影系数 | A/B/C 全部锚点 | 避免把“正交”写成“单位向量”，C 可独立阅读 |
| T18B | 实现向量旋转和内积反馈 | `latex/inner-product.tex` | 旋转角度、内积和投影长度保持一致 |

