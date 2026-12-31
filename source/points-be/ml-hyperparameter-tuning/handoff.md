# ml-hyperparameter-tuning · 超参数调优

## 一、已有成果与教学主线

核对基准为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下路径相对于本知识点目录。

树深 2 与 20 提示容量风险；0.9 与 1.1 说明验证损失如何比较。C 另以 0.82、0.76、0.79 演示从候选集合 Λ 选第二项。测试数据留到选定并重训后。

## 二、建议阅读顺序与公式位置

按下列顺序连读 `modules/A.json` 与 `modules/B.json`，隐藏管理标题。

- **A · 直觉理解**　A `a-choice` → A `a-procedure`
- **B · 原理理解**　B `b-definition` → B `b-split` → B `b-risk`

`modules/C.json` 保持独立查阅。下表为 06-6 建议的就地解释位置，引用同一份源码。

| 建议位置 | 数学基础锚点 | 公式源码 | 就地解释重点 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-validation-risk` | `latex/validation-risk.tex` | 固定候选后计算验证平均 |
| B `b-definition` 后 | C `formula-argmin` | `latex/argmin.tex` | 解释 arg min 返回候选而非损失值 |
| B `b-split` 后 | C `formula-cv` | `latex/cv.tex` | 说明每折重训后才平均 |

## 三、逐图衔接

**待制图《谁可以看到测试集》**　由 06-6 制作，插在 A `a-procedure` 之后、B `b-definition` 之前。

画训练、验证、测试三条数据流，候选 λ 经训练得到参数，再由验证损失回到选择，测试只接最终模型。验证能影响候选选择，下一段分清 λ 和训练得到的参数。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-4 | 根据三个验证损失模拟选择与重训 | C `formula-validation-risk`、C `formula-argmin`、C `formula-cv` | 选中第 2 项，重训只用开发集，测试分数不进入候选排名。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《谁可以看到测试集》，按第二节穿插公式。 | A `a-procedure` → B `b-definition`，结合 06-4 的核对结果 | 不把 0.9、1.1 擅自绑定到两种树深，三候选例明确是另一次比较。收起 C 后连读，图中的判断能由相邻正文解释。 |
