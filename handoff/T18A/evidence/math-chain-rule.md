# math-chain-rule 单点隔离核对

v24.22.3 T06 一般 ready true gaps 0 missingMaterials 0 parameters false dynamic true steps stepReading true

隔离对照通过。27 格、D～I 布尔组合、缺 F 引用、无核实的 C 例外。

实际读取 28 份点内文件。全文字段 105 正文 76 内容锚点 94 公式 17 代码 1。路径、编码、定位与原文回查通过，错属及空原文被拒。

## 逐条截取及目标

|来源锚点|区间|上下文（括号内为命中）|类型|逻辑目标|
|---|---|---|---|---|
|b-definition|[63,65)|复合函数的【导数】表示为外层|mention|#detail/math-derivative|
|b-logistic|[1,5)|在【逻辑回归】中，权重先|mention|#detail/model-logistic-regression|
|b-logistic|[27,31)|概率变换和【损失函数】。对权重求|mention|#detail/ml-loss-function|
|b-boosting|[1,5)|在【梯度提升】中，每轮常|mention|#detail/model-gradient-boosting|
|d-inner-setup|[73,79)|。把内层的【局部线性展开】除以非零的|formula|#detail/math-chain-rule/C//c-local-linear|
|d-inner-basis|[1,5)|按【导数定义】，内层差商|formula|#detail/math-derivative|
|d-inner-basis|[6,10)|导数定义，【内层差商】趋于有限值|formula|#detail/math-chain-rule/D/derive-inner/d-inner-quotient|
|d-outer-setup|[19,27)|小增量。把【外层局部线性展开】中的余项记|formula|#detail/math-chain-rule/C//c-local-linear|
|d-compose-action|[1,7)|在【外层增量等式】中代入 t|formula|#detail/math-chain-rule/D/derive-outer/d-outer-error|
|d-compose-action|[38,42)| h，再用【内层差商】替换 Δu|formula|#detail/math-chain-rule/D/derive-inner/d-inner-quotient|
|d-scalar-action|[1,5)|对【复合差商】取极限。第|formula|#detail/math-chain-rule/D/derive-compose/d-compose-quotient|
|d-scalar-action|[45,51)|导数，得到【标量一阶公式】。|formula|#detail/math-chain-rule/C//c-scalar|
|d-scalar-basis|[1,10)|由【外层误差函数的定义】，Δu 趋|formula|#detail/math-chain-rule/D/derive-outer/d-outer-error|
|d-scalar-basis|[62,66)|乘。左端按【导数定义】就是 y |formula|#detail/math-derivative|
|d-components-setup|[45,47)|) 组成的【向量】，y=f(|mention|#detail/math-vector|
|d-components-setup|[92,96)| h，沿用【内层差商】的写法，逐|formula|#detail/math-chain-rule/D/derive-inner/d-inner-quotient|
|d-components-setup|[109,113)|计算，再用【欧氏范数】衡量整个增|mention|#detail/math-norm|
|d-components-basis|[0,7)|【欧氏范数的定义】说明第二行|formula|#detail/math-norm|
|d-remainder-action|[11,15)|导，还须把【外层余项】与 &#124;h&#124;|formula|#detail/math-chain-rule/D/derive-linear/d-linear-part|
|d-remainder-basis|[26,32)|第二因子由【分量差商估计】保持有界。|formula|#detail/math-chain-rule/D/derive-components/d-components-size|
|d-paths-action|[1,7)|将【多元增量等式】除以 h，|formula|#detail/math-chain-rule/D/derive-linear/d-linear-part|
|d-paths-action|[44,51)|消失，得到【多路径求和公式】。|formula|#detail/math-chain-rule/C//c-branch-sum|
|d-paths-basis|[30,34)|取极限，而【余项估计】保证最后一|formula|#detail/math-chain-rule/D/derive-remainder/d-remainder-bound|
|d-factors-setup|[66,72)|的输入，把【标量一阶公式】写成两个随|formula|#detail/math-chain-rule/C//c-scalar|
|d-factors-action|[26,32)|用刚证明的【一阶链式法则】。求 B |theorem|#detail/math-chain-rule/D/derive-scalar/d-scalar-limit|
|d-factors-action|[45,52)|时，直接用【二阶导数的定义】。|formula|#detail/math-derivative|
|d-factors-basis|[46,50)|域内，所以【乘积表示】在 x 附|formula|#detail/math-chain-rule/D/derive-factors/d-two-factors|
|d-product-action|[2,6)|利用【乘积表示】写出一阶导|formula|#detail/math-chain-rule/D/derive-factors/d-two-factors|
|d-product-basis|[17,21)|两个差商按【导数定义】分别趋于 |formula|#detail/math-derivative|
|d-second-action|[1,7)|将【两个因子的值】和各自的导|formula|#detail/math-chain-rule/D/derive-factors/d-two-factors|
|d-second-action|[8,13)|因子的值和【各自的导数】代入乘积法|formula|#detail/math-chain-rule/D/derive-factors/d-factor-rates|
|d-second-action|[15,19)|的导数代入【乘积法则】，合并相同|theorem|#detail/math-chain-rule/D/derive-product/d-product-limit|
|d-second-action|[29,35)|因子，得到【标量二阶公式】。|formula|#detail/math-chain-rule/C//c-second|
|g-scenario|[98,101)|1}、不含【正则项】的二元交叉|mention|#detail/opt-regularization|
|g-scenario|[102,107)|含正则项的【二元交叉熵】作为教学示|mention|#detail/stat-cross-entropy|
|g-dependency-chain|[81,83)|权重先通过【内积】改变线性得|mention|#detail/math-inner-product|
|g-update|[6,8)|练时用这个【梯度】更新权重，|mention|#detail/math-gradient|
|g-update|[15,19)|权重，例如【梯度下降】写成 w_|mention|#detail/opt-gradient-descent|
|g-cautions|[31,36)|若改用带 【L2 正则】的目标，权|mention|#detail/opt-l2-regularization|

首提 12，公式引用 25，定理引用 2。

## 目录反查

正式名按字面逐段查找。下列命中数含嵌套词与重复，是否独立提及另见证据索引。

- 链式法则 10 a-motivation@65
- 导数 79 b-definition@63
- 梯度 9 b-boosting@1
- 内积 1 g-dependency-chain@81
- 范数 2 d-components-setup@111
- 向量 3 d-components-setup@45
- 损失函数 5 b-logistic@27
- 梯度下降 1 g-update@15
- 交叉熵 1 g-scenario@104
- 熵 1 g-scenario@106
- 梯度提升 1 b-boosting@1
- 逻辑回归 2 b-logistic@1

|ID|详情|正式名|标题|简释|
|---|---|---|---|---|
|math-derivative|detail-math-derivative|导数|导数（Derivative）|导数描述函数对输入的局部变化率，是梯度和优化算法的基础。|
|model-logistic-regression|detail-model-logistic-regression|逻辑回归|逻辑回归（Logistic Regression）|逻辑回归用 sigmoid 变换线性预测值，建模二分类的条件概率。|
|ml-loss-function|detail-ml-loss-function|损失函数|损失函数（Loss Function）|损失函数把单个预测与真实目标之间的偏差表示为可比较的数值，是训练目标和评估指标的基础。|
|model-gradient-boosting|detail-model-gradient-boosting|梯度提升|梯度提升（Gradient Boosting）|梯度提升逐轮拟合当前损失的负梯度，并把弱学习器加权累加。|
|math-vector|detail-math-vector|向量|向量（Vector）|向量是具有大小和方向的有序数列，在机器学习中用于表示样本、参数和特征。|
|math-norm|detail-math-norm|范数|范数（Norm）|范数是衡量向量或矩阵大小的函数，常用于距离、正则化和误差度量。|
|opt-regularization|detail-opt-regularization|正则化|正则化（Regularization）|正则化在经验目标之外加入复杂度约束或惩罚，以控制模型自由度并改善泛化。|
|stat-cross-entropy|detail-stat-cross-entropy|交叉熵|交叉熵（Cross-Entropy）|交叉熵是用一个概率分布编码来自另一个分布的事件时的平均负对数概率，可作为分布比较量或分类训练损失。|
|math-inner-product|detail-math-inner-product|内积|内积（Inner Product）|内积把两个向量映射为标量，并定义相似性、正交性和投影。|
|math-gradient|detail-math-gradient|梯度|梯度（Gradient）|梯度由多元函数对各变量的偏导数组成，指向局部增长最快的方向。|
|opt-gradient-descent|detail-opt-gradient-descent|梯度下降|梯度下降（Gradient Descent）|梯度下降沿目标函数负梯度方向迭代更新参数。|
|opt-l2-regularization|detail-opt-l2-regularization|L2 正则化|L2 正则化（L2 Regularization）|L2 正则化把参数平方和加入目标函数，平滑系数并抑制过大参数。|

## 附件复算（设计表，未运行演示）

8 行状态与 8 个时间区间一致。按表取值，空项代表未计算或未显示。

|毫秒|步骤|x|u|a|b|y|上路|下路|累计|总导数|
|---|---|---|---|---|---|---|---|---|---|---|
|0|0|1|—|—|—|—|—|—|—|—|
|2000|1|1|3|—|—|—|—|—|—|—|
|4000|2|1|3|9|3|—|—|—|—|—|
|6000|3|1|3|9|3|12|—|—|—|—|
|8000|4|1|3|9|3|12|—|—|—|—|
|10000|5|1|3|9|3|12|6|—|6|—|
|11500|5|1|3|9|3|12|6|—|6|—|
|11999|5|1|3|9|3|12|6|—|6|—|
|12000|6|1|3|9|3|12|6|1|7|—|
|14000|7|1|3|9|3|12|6|1|7|14|
|16000|7|1|3|9|3|12|6|1|7|14|

- 步 0→6，u —→3，a —→9，b —→3，y —→12，上路 —→6，下路 —→1，累计 —→7
- 步 7→5，下路 1→—，累计 7→6，总导数 14→—
- 步 7→2，y 12→—，上路 6→—，下路 1→—，累计 7→—，总导数 14→—
- 步 7→0，u 3→—，a 9→—，b 3→—，y 12→—，上路 6→—，下路 1→—，累计 7→—，总导数 14→—

06-3.3，h = 0.125，两值 13.8125、10.3125，差商 14。

H 的两次增量（万分之一为单位）为 701、1404。I 的 20 段积与 1100 段浮点边界核对通过。

G 受控复算，标签 0，特征 2，损失差商 0.9999999999954489。

G 受控复算，标签 0，特征 0，损失差商 0。

G 受控复算，标签 1，特征 2，损失差商 -1.0000000000065512。

G 受控复算，标签 1，特征 0，损失差商 0。

06-4，h = 1e-5，Python 3.12.14

```text
x=1, u=3, a=9, b=3, y=12
上路贡献=6
下路贡献=1
共享节点完整贡献 dy/du=7
链式法则 dy/dx=14
中心差分=14.000000000181
绝对误差=1.805e-10
验证通过
```
