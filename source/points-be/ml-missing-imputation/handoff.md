# ml-missing-imputation｜缺失值填补

## 一、已有成果与教学主线

核心问题是未知不能直接当成 0，填补还必须防止信息泄漏。主线从收入缺失被写成 0 的例子切入，再比较中位数、分组或模型填补，并保留缺失指示变量。关键对象是 X_{ij}、r_{ij}、M_{ij}、训练统计量 q_j 和 X'_{ij}。填补不是恢复真实值，效果取决于缺失机制。

## 二、建议阅读顺序与公式位置

1. A｜a-missing → A｜a-judge → B｜b-definition → B｜b-mechanism → B｜b-condition。
2. C｜c-notation 使用 latex/indicator.tex，C｜c-median 使用 latex/median.tex，C｜c-indicator 使用 latex/impute.tex，最后读 C｜c-leakage。

## 三、逐图衔接

- 图 1 放在 A｜a-missing 后，画缺失、错误的 0 和未知标记，承接 A｜a-judge。
- 图 2 放在 B｜b-mechanism 后，画观测值、中位数填补点和 M=1 标记，承接 B｜b-condition。
- 图 3 放在 C｜c-leakage 后，画训练折拟合 q_j、验证折复用 q_j 的流程，禁止重新估计。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
06-3.1|推导中位数填补、缺失指示和组合输入公式|C｜c-notation、c-median、c-indicator 及 3 个 latex 文件|r=0、r=1 两种情况正确
06-3.2|固定训练观测集合、q_j 和 r_{ij}，复算填补值|C｜c-median、c-leakage|训练和验证统计量不混用
06-3.3|设计缺失标记、填补和下游输入的动态流程|B｜b-mechanism、C｜c-indicator|能观察 M 与填补值的独立作用
06-3.4|设计表格缺失标记和防泄漏流程图|A｜a-missing、C｜c-leakage|标注统计量来源和复用方向
06-5|比较均值、中位数、模型填补及不同缺失机制|B｜b-mechanism、b-condition|给出异常值和群体缺失反例
06-6|连读 A｜a-missing→a-judge→B｜b-definition，插入防泄漏图后进入 B｜b-mechanism，保留 C 独立查阅|A、B 锚点及 C 公式|不把填补值写成真实值
T18B|实现训练统计量拟合、验证应用和缺失指示输出|C｜c-median、c-indicator、c-leakage|输出 X'、M 和泄漏检查
