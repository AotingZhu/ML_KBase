# ml-logistic-loss｜逻辑损失

## 一、已有成果与教学主线

核心问题是二分类不仅要判断类别，还要评价概率置信度。主线使用真实标签 1 时 p=0.9、0.6、0.1 的对照，再连接 logit z=x^T w+b、sigmoid 概率 p 和二元交叉熵。条件是 y∈{0,1}、p∈(0,1)，真实类别对应概率越小损失越大。

## 二、建议阅读顺序与公式位置

1. A｜a-probability → A｜a-judge → B｜b-definition → B｜b-mechanism → B｜b-condition。
2. C｜c-probability、c-sigmoid 使用 latex/sigmoid.tex，C｜c-loss 使用 latex/loss.tex，C｜c-probability 的平均目标使用 latex/average.tex，最后读 C｜c-example。

## 三、逐图衔接

- 图 1 放在 A｜a-probability 后，画真实 y=1 时 p=0.9、0.6、0.1 的概率轴，承接 A｜a-judge。
- 图 2 放在 B｜b-mechanism 后，画 sigmoid 的 z-p 曲线并标出 z=0、p=0.5，承接 B｜b-condition。
- 图 3 放在 C｜c-loss 后，画 y=1、y=0 的对数损失曲线，保持 p∈(0,1)。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
06-3.1|推导 sigmoid、二元交叉熵及 log-likelihood 到平均损失的关系|C｜c-sigmoid、c-loss、c-probability 及 3 个 latex 文件|区分 logit、概率、标签和平均范围
06-3.2|固定 y、p、x_i、w、b，复算 0.223 与 1.609|A｜a-judge、C｜c-example|概率边界和对数计算正确
06-3.3|设计 z 改变时 p 与损失同步变化|B｜b-mechanism、C｜c-sigmoid|正确和错误置信度反馈方向正确
06-3.4|设计 sigmoid 与两类对数损失曲线|C｜c-sigmoid、c-loss|不混淆概率和 0.5 阈值
06-5|比较逻辑、合页和 0-1 损失的概率解释、间隔要求和可导性|B｜b-definition、b-condition|给出损失与准确率不一致的情况
06-6|连读 A｜a-probability→a-judge→B｜b-definition，插入 sigmoid 图后进入 B｜b-mechanism，保留 C 独立查阅|A、B 锚点及 C 公式|图前提问概率，图后解释 logit 到概率
T18B|实现 logit、sigmoid、逻辑损失和平均损失的稳定复算|C｜c-probability、c-example|改变 y 或 z 后反馈正确
