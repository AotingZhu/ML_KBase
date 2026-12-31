# opt-regularization · 正则化

## 一、已有成果与教学主线

过原点直线拟合 (1,3)、(−1,−3)，留出 (2,4)。平方惩罚让斜率从 3 收缩，单次验证改善不能证明普遍受益。

## 二、建议阅读顺序与公式位置

A `a-fit` → A `a-resist` → B `b-choice` → B `b-balance` → B `b-bias` → B `b-select`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-choice` 后 | C `c-regularized` | `latex/regularized.tex` | 训练准则 |
| B `b-balance` 后 | C `c-slope` | `latex/slope.tex` | 斜率解 |
| B `b-select` 后 | C `c-validation` | `latex/validation.tex` | 留出损失 |

## 三、逐图衔接

**斜率与留出点**（待制，06-6）。B `b-balance` 后，接 B `b-bias`。训练点实心、验证点空心，叠画斜率 3、2、1，标 x=2 的预测 6、4、2。由中间线命中转入偏差和波动。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.2 | 固定训练样本，取 λ=0、0.5、2，独立计算留出损失 | B `b-select`，C `c-regularized`、C `c-slope`、C `c-validation` | 对应 2、0、2，选强度时不加训练惩罚。 |
| 06-6 | 制作并嵌入《斜率与留出点》，按上表穿插公式 | B `b-balance` → B `b-bias`，参考 06-3.2 的核对结果 | 说明第三次读数若改成 6 结论会变，验证与测试各司其职。收起 C 后仍能解释图中判断。 |
