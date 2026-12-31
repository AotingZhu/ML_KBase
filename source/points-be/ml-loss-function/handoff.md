# ml-loss-function · 损失函数

## 一、已有成果与教学主线

核对基准为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下路径相对于本知识点目录。

分类对比交叉熵与 0-1 损失，回归对比平方与绝对损失，分别回答是否关心置信度和大偏差。C 的两个样本展示如何聚合，再把参数惩罚与样本代价区分开。

## 二、建议阅读顺序与公式位置

按下列顺序连读 `modules/A.json` 与 `modules/B.json`，隐藏管理标题。

- **A · 直觉理解**　A `a-score` → A `a-judge`
- **B · 原理理解**　B `b-definition` → B `b-role` → B `b-condition`

`modules/C.json` 保持独立查阅。下表为 06-6 建议的就地解释位置，引用同一份源码。

| 建议位置 | 数学基础锚点 | 公式源码 | 就地解释重点 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-sample-loss` | `latex/sample-loss.tex` | 指明预测和真值如何变成标量 |
| B `b-definition` 后 | C `formula-empirical-risk` | `latex/empirical-risk.tex` | 由样本平均得到经验风险 |
| B `b-role` 后 | C `formula-regularized` | `latex/regularized.tex` | 区分 λΩ 与样本代价 |

## 三、逐图衔接

**待制图《样本代价怎样影响训练目标》**　由 06-6 制作，插在 B `b-definition` 之后、B `b-role` 之前。

并列画 (1,3)→均值 2 和 (1,9)→均值 5，正则项在平均之后另用一条支路汇入。单项代价会影响整体，下一段再解释优化信号和复杂度约束。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-5 | 固定一组标签，比较只看判错与关注概率的规则 | C `formula-sample-loss`、C `formula-empirical-risk`、C `formula-regularized` | 举出分类结果相同而概率损失不同的情况，解释为何还要检查业务指标。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《样本代价怎样影响训练目标》，按第二节穿插公式。 | B `b-definition` → B `b-role`，结合 06-5 的核对结果 | 分类和回归保留各自的输出类型，C 中的 1、3、9 明确是已算出的损失，不再平方。收起 C 后连读，图中的判断能由相邻正文解释。 |
