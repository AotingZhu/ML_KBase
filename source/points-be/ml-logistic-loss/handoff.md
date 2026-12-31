# ml-logistic-loss · 逻辑损失

## 一、已有成果与教学主线

核对基准为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下路径相对于本知识点目录。

先比较正类下 0.9、0.6、0.1 的排序，再以 p=0.8、0.2 核算置信度代价。标签 1 取 −log p，标签 0 取 −log(1−p)。由 logit 计算时注意极端值稳定性。

## 二、建议阅读顺序与公式位置

按下列顺序连读 `modules/A.json` 与 `modules/B.json`，隐藏管理标题。

- **A · 直觉理解**　A `a-probability` → A `a-judge`
- **B · 原理理解**　B `b-definition` → B `b-mechanism` → B `b-condition`

`modules/C.json` 保持独立查阅。下表为 06-6 建议的就地解释位置，引用同一份源码。

| 建议位置 | 数学基础锚点 | 公式源码 | 就地解释重点 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-loss` | `latex/loss.tex` | 对照两个标签下保留的项 |
| B `b-mechanism` 后 | C `formula-sigmoid` | `latex/sigmoid.tex` | 连接线性分数和正类概率 |
| B `b-mechanism` 后 | C `formula-average` | `latex/average.tex` | 把单样本损失平均为训练目标 |

## 三、逐图衔接

**待制图《同一概率对两种标签意味着什么》**　由 06-6 制作，插在 A `a-judge` 之后、B `b-definition` 之前。

以 p 为横轴，在开区间上画两条负对数曲线，标正类在 0.8 和 0.2 处约为 0.223、1.609。两条曲线左右对称，下一段用 y 解释选取哪一项。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-4 | 对相同 logit 比较稳定实现与概率代入 | C `formula-sigmoid`、C `formula-loss`、C `formula-average` | 普通输入复现两个自然对数值，极端有限分数不直接计算 log(0)。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《同一概率对两种标签意味着什么》，按第二节穿插公式。 | A `a-judge` → B `b-definition`，结合 06-4 的核对结果 | 衔接概率与分数时区分 p 和 z，说明阈值分类准确率与连续损失衡量的对象不同。收起 C 后连读，图中的判断能由相邻正文解释。 |
