# ml-model-comparison｜模型比较

## 一、已有成果与教学主线

核心问题是模型分数差异是否真实、是否符合任务代价。主线从准确率 0.91 与 0.90 的表面比较切入，再用五折分数展示平均值与稳定性取舍。关键对象是评价集、评分函数 s、模型 f_A、f_B、配对差 Δ、折数 K 和 S_{kr}。比较协议必须统一数据划分、指标和预处理。

## 二、建议阅读顺序与公式位置

1. A｜a-question → A｜a-judgment → B｜b-definition → B｜b-protocol → B｜b-uncertainty。
2. C｜c-score 使用 latex/score.tex，C｜c-difference 使用 latex/difference.tex，C｜c-cv 使用 latex/cv-mean.tex，最后读 C｜c-example。

## 三、逐图衔接

- 图 1 放在 A｜a-question 后，画准确率与漏检、少报代价的差异，承接 A｜a-judgment。
- 图 2 放在 B｜b-protocol 后，画统一数据、指标和预处理流程，承接 B｜b-uncertainty。
- 图 3 放在 C｜c-cv 后，画两模型五折点和均值线，保持五折数值一致。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
06-3.1|推导配对评分差、K 折均值和折间波动|C｜c-score、c-difference、c-cv 及 3 个 latex 文件|评分方向和样本配对关系明确
06-3.2|固定 m、K、评分函数和五折分数，复算均值 0.904|A｜a-judgment、C｜c-example|均值和波动可复核
06-3.3|设计同一折上不同模型分数和汇总过程|B｜b-uncertainty、C｜c-cv|可观察均值、波动和配对差
06-3.4|设计统一比较协议和五折分布图|B｜b-protocol、C｜c-cv|不把折间标准差当总体波动
06-5|比较准确率、F1、概率损失、MAE、MSE、R² 的选择依据|A｜a-question、B｜b-protocol|结合业务代价和不确定性
06-6|连读 A｜a-question→a-judgment→B｜b-definition，插入协议图后进入 B｜b-protocol，保留 C 独立查阅|A、B 锚点及 C 公式|说明同数据、同指标、同协议
T18B|实现同一评价集上的评分、配对差和 K 折汇总|C｜c-score、c-difference、c-cv|均值、折分数和差值方向一致
