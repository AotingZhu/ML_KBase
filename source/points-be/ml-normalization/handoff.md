# ml-normalization｜归一化

## 一、已有成果与教学主线

核心问题是特征尺度差异会让距离、线性模型或梯度优化被大数值特征支配。主线用身高厘米与收入元对照，再用 x=(2,4,6) 的最小最大缩放和测试值 x=8 说明训练参数必须固定。关键对象是 X∈R^{n×p}、a_j、b_j、μ_j、σ_j 和目标区间 [l,u]。最小最大保留顺序但不消除异常值，标准化不保证固定区间。

## 二、建议阅读顺序与公式位置

1. A｜a-scale → A｜a-judgment → B｜b-definition → B｜b-methods → B｜b-leakage。
2. C｜c-minmax 使用 latex/minmax.tex，C｜c-standard 使用 latex/standard.tex，C｜c-shape 使用 latex/target-range.tex，最后读 C｜c-example。

## 三、逐图衔接

- 图 1 放在 A｜a-scale 后，画缩放前不同单位特征的数轴或散点，承接 A｜a-judgment。
- 图 2 放在 B｜b-methods 后，并列画最小最大和标准化映射，标注训练参数来源，承接 B｜b-leakage。
- 图 3 放在 C｜c-example 后，画训练范围 [2,6]、x=4 的 0.5 和 x=8 的 1.5，提醒测试值不重新拟合。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
06-3.1|推导最小最大、标准化和目标区间变换，说明常数列分母为零|C｜c-minmax、c-standard、c-shape 及 3 个 latex 文件|维度、分母条件和映射正确
06-3.2|固定 a=2、b=6、x=4/8，复算 0.5 和 1.5，核对列形状|A｜a-judgment、C｜c-example、c-shape|使用训练参数，不重新估计测试集
06-3.3|设计缩放前后特征值和超出范围的新样本变化|A｜a-scale、C｜c-example|观察尺度变化与越界状态
06-3.4|设计尺度对比、两种缩放曲线和参数复用图|A｜a-scale、B｜b-methods、b-leakage|区分最小最大与标准化
06-5|比较最小最大、标准化、按范数缩放及树模型的尺度敏感性|B｜b-methods、b-leakage|给出异常值、常数列和分布漂移边界
06-6|连读 A｜a-scale→a-judgment→B｜b-definition，插入缩放图后进入 B｜b-methods，保留 C 独立查阅|A、B 锚点及 C 公式|明确参数来源，不把未来值强行限制在 [0,1]
T18B|实现按训练参数进行最小最大、标准化和目标区间转换|C｜c-minmax、c-standard、c-example|输出变换值、参数来源和常数列提示
