# ml-mse-mae-r2｜回归评估指标

## 一、已有成果与教学主线

核心问题是 MSE、MAE 和 R² 观察的对象不同。主线用残差 (−2,1,1) 与 (−4,0,0) 对比，说明 MAE 可相同而 MSE 更惩罚单个大误差，再说明 R² 相对均值基线的改进。关键对象是 e_i、m、ȳ、SS_res 和 SS_tot。MSE 为平方单位，MAE 为原单位，R² 可为负。

## 二、建议阅读顺序与公式位置

1. A｜a-three-views → A｜a-judgment → B｜b-definition → B｜b-meaning → B｜b-condition。
2. C｜c-metrics 使用 latex/mse-mae.tex，C｜c-r2 使用 latex/r2.tex，C｜c-example 核对 MSE=2、MAE=4/3。C 保持可独立查阅。

## 三、逐图衔接

- 图 1 放在 A｜a-three-views 后，画同一残差下 MSE、MAE 对照，标注单位，承接 A｜a-judgment。
- 图 2 放在 B｜b-meaning 后，画 e、|e|、e² 曲线，标出 1、2、4，承接 B｜b-condition。
- 图 3 放在 C｜c-r2 后，画模型预测、均值基线、SS_res 和 SS_tot，承接 C｜c-example。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
06-3.1|推导 MSE、MAE 和 R²，说明 SS_tot=0 时 R² 不可用|C｜c-metrics、c-r2 及 2 个 latex 文件|公式、量纲和基线无混淆
06-3.2|固定 m、e_i、ȳ，复算两组残差及 R² 所需数据|A｜a-judgment、C｜c-example|明确残差不能单独决定 R²
06-3.3|设计改变单个残差时三项指标的动态变化|A｜a-judgment、B｜b-meaning|观察 MSE 放大大误差
06-3.4|设计残差惩罚曲线和均值基线图|B｜b-meaning、C｜c-r2|标注单位、基线和负 R²
06-5|比较 MSE、MAE、R² 的适用任务和误读风险|B｜b-meaning、b-condition|明确 R² 不是准确率
06-6|连读 A｜a-three-views→a-judgment→B｜b-definition，插入残差曲线后进入 B｜b-meaning，保留 C 独立查阅|A、B 锚点及 C 公式|先解释指标差异，再讲公式和基线
T18B|实现残差输入下三项指标复算与边界提示|C｜c-metrics、c-r2、c-example|SS_tot=0 时提示不可计算
