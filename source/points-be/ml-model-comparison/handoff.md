# ml-model-comparison · 模型比较

## 一、已有成果与教学主线

单次准确率 0.91 对 0.90 不足以下结论。换用同折配对，A 均值略高而 B 更稳。须预先确定评分方向、划分和资源约束。

## 二、建议阅读顺序与公式位置

A `a-question` → A `a-judgment` → B `b-definition` → B `b-protocol` → B `b-uncertainty`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-score` | `latex/score.tex` | 样本评分 |
| B `b-definition` 后 | C `formula-difference` | `latex/difference.tex` | 配对差 |
| B `b-protocol` 后 | C `formula-cv-mean` | `latex/cv-mean.tex` | 折均值 |

## 三、逐图衔接

**同折连线**（待制，06-6）。A `a-judgment` 后，接 B `b-definition`。横排五折，A 标 0.91、0.90、0.92、0.89、0.90，B 固定 0.90。突出第四折反转，转入配对协议。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 逐折计算 A−B，核对均值 | B `b-protocol`，C `formula-score`、C `formula-difference`、C `formula-cv-mean` | 两均值 0.904、0.900，平均差 0.004，未据此作显著性结论。 |
| 06-6 | 制作并嵌入《同折连线》，按上表穿插公式 | A `a-judgment` → B `b-definition`，参考 06-3.2 的核对结果 | 分清单次测试、交叉验证与最终报告，折间离散不等同总体波动。收起 C 后仍能解释图中判断。 |
