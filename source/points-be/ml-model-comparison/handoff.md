# ml-model-comparison · 模型比较

## 一、已有成果与教学主线

核对基准为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下路径相对于本知识点目录。

单次测试准确率 0.91 与 0.90 引出代价问题。另看五折，A 的均值 0.904，B 各折都是 0.90，微小均值优势还要结合波动和部署成本判断。

## 二、建议阅读顺序与公式位置

按下列顺序连读 `modules/A.json` 与 `modules/B.json`，隐藏管理标题。

- **A · 直觉理解**　A `a-question` → A `a-judgment`
- **B · 原理理解**　B `b-definition` → B `b-protocol` → B `b-uncertainty`

`modules/C.json` 保持独立查阅。下表为 06-6 建议的就地解释位置，引用同一份源码。

| 建议位置 | 数学基础锚点 | 公式源码 | 就地解释重点 |
|---|---|---|---|
| A `a-judgment` 后 | C `formula-cv-mean` | `latex/cv-mean.tex` | 按折求均值 |
| B `b-definition` 后 | C `formula-score` | `latex/score.tex` | 先统一评分方向 |
| B `b-uncertainty` 后 | C `formula-difference` | `latex/difference.tex` | 用同一测试样本配对求差 |

## 三、逐图衔接

**待制图《均值领先是否每折都赢》**　由 06-6 制作，插在 A `a-judgment` 之后、B `b-definition` 之前。

按折标 A 的 0.91、0.90、0.92、0.89、0.90 和 B 的水平线 0.90，另标两均值。A 有胜有平也有负，下一段说明为什么双方必须共享划分与评价协议。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 保持折编号配对，逐折计算 A 减 B | C `formula-score`、C `formula-difference`、C `formula-cv-mean` | 差为 0.01、0、0.02、−0.01、0，平均 0.004，不据此直接断言显著性。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《均值领先是否每折都赢》，按第二节穿插公式。 | A `a-judgment` → B `b-definition`，结合 06-3.2 的核对结果 | 分清单次测试与开发期五折比较，逐样本差值和逐折分数分别解释。收起 C 后连读，图中的判断能由相邻正文解释。 |
