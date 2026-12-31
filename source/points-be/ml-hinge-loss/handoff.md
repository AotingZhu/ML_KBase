# ml-hinge-loss · 合页损失

## 一、已有成果与教学主线

核对基准为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下路径相对于本知识点目录。

先固定 y=+1 比较分数 2、0.3、−1，再用负类检验间隔 m=ys。间隔小于 1 时按缺口受罚，达到 1 后不再获益。注意分类边界 0 和折点 1 的区别。

## 二、建议阅读顺序与公式位置

按下列顺序连读 `modules/A.json` 与 `modules/B.json`，隐藏管理标题。

- **A · 直觉理解**　A `a-margin` → A `a-judge`
- **B · 原理理解**　B `b-definition` → B `b-mechanism` → B `b-limit`

`modules/C.json` 保持独立查阅。下表为 06-6 建议的就地解释位置，引用同一份源码。

| 建议位置 | 数学基础锚点 | 公式源码 | 就地解释重点 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-definition` | `latex/definition.tex` | 用标签乘分数得到间隔 |
| B `b-mechanism` 后 | C `formula-piecewise` | `latex/piecewise.tex` | 将最大值改写成两段 |
| B `b-mechanism` 后 | C `formula-average` | `latex/average.tex` | 单独展示平均损失，区分额外正则项 |

## 三、逐图衔接

**待制图《判对是否就没有损失》**　由 06-6 制作，插在 A `a-judge` 之后、B `b-definition` 之前。

横轴 m，纵轴损失，画过 (−1,2)、(0,1)、(0.3,0.7)、(1,0) 的折线及右侧零线，标 1.2、3。正间隔仍可有损失，下一段用最大值式统一三种情况。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-2 单点核实 | 把 0 ≤ ys < 1 统称分对，ys=0 位于边界，原文未给零分时的判类规则。需确认边界措辞，损失值仍为 1。 | `modules/B.json` · B `b-mechanism` | 写明零分时的判类约定，或单列边界。如需修正，仅回到 06-2 修正此点，确认后再交 06-6。 |
| 06-3.2 | 用 (+1,0.3)、(−1,−1.5) 和间隔等于 1 的样本检查分段 | C `formula-definition`、C `formula-piecewise`、C `formula-average` | 依次得到损失 0.7、0、0，两段在折点取值相同。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《判对是否就没有损失》，按第二节穿插公式。 | A `a-judge` → B `b-definition`，结合 06-3.2 的核对结果 | 强调折点在 1，分类边界在 0，负类示例先乘标签再读横轴。收起 C 后连读，图中的判断能由相邻正文解释。 |
