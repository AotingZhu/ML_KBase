# ml-hyperparameter-tuning · 超参数调优

## 一、已有成果与教学主线

树深 2 和 20 说明容量选择。先训练参数 θ，再以验证损失 0.9 与 1.1 比较候选。C 另用三组数解释 argmin，测试集留到最终。

## 二、建议阅读顺序与公式位置

A `a-choice` → A `a-procedure` → B `b-definition` → B `b-split` → B `b-risk`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| A `a-procedure` 后 | C `formula-validation-risk` | `latex/validation-risk.tex` | 验证均值 |
| B `b-definition` 后 | C `formula-argmin` | `latex/argmin.tex` | 选择 λ |
| B `b-split` 后 | C `formula-cv` | `latex/cv.tex` | 折均值 |

## 三、逐图衔接

**选择与报告**（待制，06-6）。A `a-procedure` 后，接 B `b-definition`。并列两条训练到验证的箭头，标 0.9、1.1，较低者进入重训，测试端只接最终模型。引出 θ 和 λ 的分工。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 固定指标和划分，复算三候选 0.82、0.76、0.79 | B `b-split`，C `formula-validation-risk`、C `formula-argmin`、C `formula-cv` | 返回第二个设置，0.76 是损失值，不能代作 λ。 |
| 06-6 | 制作并嵌入《选择与报告》，按上表穿插公式 | A `a-procedure` → B `b-definition`，参考 06-3.2 的核对结果 | 两次比较分开标注，说明每折重训和测试隔离。收起 C 后仍能解释图中判断。 |
