# ml-generalization-error｜泛化误差

## 一、已有成果与教学主线

核心问题是训练集表现能否代表未来样本表现。主线从训练误差很低但新样本可能失准的过拟合现象切入，沿用弯曲曲线记住 20 个观测点的例子，再比较模型 A、B 的训练误差和验证误差。关键对象是训练集 S、新样本 (X,Y)、模型 f_S、损失 L、总体风险 R(f_S) 和经验风险 R_S(f_S)。判断依赖独立同分布近似、模型复杂度、样本量和噪声。

## 二、建议阅读顺序与公式位置

1. A｜a-gap → A｜a-judge → B｜b-definition → B｜b-gap → B｜b-condition。
2. C｜c-setup 后，C｜c-risk 使用 source/points-be/ml-generalization-error/latex/risk.tex。
3. C｜c-empirical 使用 latex/empirical-risk.tex，C｜c-example 后使用 latex/gap.tex。C 保持可独立查阅。

## 三、逐图衔接

- 图 1 放在 A｜a-gap 后，画训练误差与验证误差随复杂度变化的曲线，标出验证误差先降后升，承接 A｜a-judge。
- 图 2 放在 B｜b-definition 后，画训练样本平均与独立新样本平均的关系，保持同一损失 L，承接 B｜b-gap。
- 图 3 放在 C｜c-example 后，画 0.5、1.2 和观察差距 0.7，注明测试差距不是总体风险的精确差距。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
06-3.1|推导总体风险、经验风险和泛化差距，区分期望与样本平均|C｜c-risk、c-empirical、c-example 及 3 个 latex 文件|符号、独立样本条件和估计含义正确
06-3.2|固定 n、损失 L、训练集和评价集，复算 0.5、1.2、0.7|A｜a-judge、C｜c-example|计算可复核且不把 0.7 当无偏总体差距
06-3.3|设计复杂度变化时训练误差与验证误差的动态变化|A｜a-gap、B｜b-gap|能观察过拟合转折
06-3.4|设计总体风险、经验风险和观察差距的视觉关系|C｜c-risk、c-empirical、c-example|不把有限样本平均伪装成总体值
06-5|比较过拟合、欠拟合、分布漂移和数据泄漏|B｜b-gap、b-condition|给出验证误差失去代表性的边界
06-6|连读 A｜a-gap→a-judge→B｜b-definition，插入复杂度图后进入 B｜b-gap，保留 C 独立查阅|A、B 全部锚点及 C 公式|图前有问题、图后有结论、无重复开场
T18B|实现训练/验证误差随复杂度变化的可复算示例|A｜a-gap、B｜b-gap|参数变化后两条曲线和转折反馈稳定
