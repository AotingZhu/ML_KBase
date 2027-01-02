# ml-least-squares-loss｜最小二乘损失

## 一、已有成果与教学主线

核心问题是正负残差直接相加会抵消，因此用平方转成非负代价。主线从残差 1、−1 的抵消切入，沿用预测 ŷ_i=x_i^T w+b，再说明大残差平方后影响更大。关键对象是 x_i∈R^p、w∈R^p、b、y_i、e_i 和设计矩阵 X。平方损失适合重视大误差的任务，但对异常值敏感。

## 二、建议阅读顺序与公式位置

1. A｜a-residual → A｜a-judge → B｜b-definition → B｜b-mechanism → B｜b-limit。
2. C｜c-model 使用 latex/prediction.tex，C｜c-loss 使用 latex/loss.tex，C｜c-matrix 使用 latex/matrix.tex，最后读 C｜c-example。

## 三、逐图衔接

- 图 1 放在 A｜a-residual 后，画真实值、预测值和正负残差，承接 A｜a-judge。
- 图 2 放在 B｜b-mechanism 后，画 e 与 e² 曲线，标出 e=1、e=2，承接 B｜b-limit。
- 图 3 放在 C｜c-matrix 后，画样本、回归线和残差线，保持 x_i、ŷ_i、y_i 符号一致。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
06-3.1|从平方残差推到平均损失和矩阵范数形式，检查维度|C｜c-model、c-loss、c-matrix 及 3 个 latex 文件|Xβ、y−Xβ 和范数维度合法
06-3.2|固定 n、p、x_i、w、b，复算残差示例|A｜a-judge、C｜c-example|MSE 数值可复核
06-3.3|设计参数调整时回归线、残差和损失同步变化|B｜b-mechanism、C｜c-matrix|残差方向与损失反馈一致
06-3.4|设计残差平方惩罚和矩阵几何含义图|A｜a-residual、C｜c-matrix|区分残差、平方代价和总损失
06-5|比较平方、绝对损失和异常值反应|B｜b-limit|说明高斯噪声条件和稳健替代
06-6|连读 A｜a-residual→a-judge→B｜b-definition，插入 e² 曲线后进入 B｜b-mechanism，保留 C 独立查阅|A、B 锚点及 C 公式|图文解释为何平方
T18B|实现参数、残差和平均平方损失复算|C｜c-loss、c-matrix|预测、残差和矩阵结果一致
