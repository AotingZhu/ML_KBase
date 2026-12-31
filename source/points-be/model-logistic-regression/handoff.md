# 逻辑回归（model-logistic-regression） · 06-2 交接

## 本轮已完成

同样多一处警示，为什么破损概率的增量会变？训练组按警示数 x=0、1、2 各取 10 件，破损数为 2、5、8。无惩罚、含截距，拟合 b=−ln 4、w=ln 4，外推 x=3 仅解释模型行为。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/`、`handoff.md`。公式源码见下表。普通配图尚待制作。

## 建议阅读顺序

`a-warning` → `a-odds` → `b-link` → `b-learn` → `a-compare` → `b-action`

在下列正文段落就近引用 C 中的公式，避免重复排印。

| 正文锚点 | 公式锚点 | 源码 | 随式说明 |
|---|---|---|---|
| `b-link` | `formula-logit` | `latex/logit.tex` | `c-logit` |
| `a-compare` | `formula-sigmoid` | `latex/sigmoid.tex` | `c-sigmoid` |
| `b-learn` | `formula-fit` | `latex/fit.tex` | `c-fit` |

C 独立查阅顺序为 `formula-logit` → `c-logit` → `formula-sigmoid` → `c-sigmoid` → `formula-fit` → `c-fit`。

## 普通配图设计

### 《从几率到概率》 · A 模块

由 06-6 放在 `a-odds` 之后、`b-link` 之前。上下对齐两条刻度，上排用等距的对数几率刻度标 1/4、1、4、16 对应的几率，下排按概率线性刻度标 0.2、0.5、0.8、16/17。连线只表示同一预测的两种读法，最后一项虚线标外推。

比较最后两段的概率间距，再解释取对数为什么能把乘法变成加法。

## 后续工作与验收

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 解对数几率方程，并固定其余特征比较相邻两次输入。 | `formula-logit`、`formula-sigmoid` | 得到逆变换与几率倍数，说明 w 不能直接读作概率增量。 |
| 06-4 | 将分组计数展开为 30 行，关闭正则化拟合，分别计算两种复检策略。 | `b-learn`、`formula-fit`、`b-action` | 参数约为 −1.3863、1.3863。用理论概率检验等号，避免浮点误差改变 0.5 边界。 |
| 06-5 | 在 x=3 比较线性概率外推与逻辑回归外推。 | `a-warning`、`a-compare` | 区分越界、概率范围合法和经新样本验证这三件事。 |
| 06-6 | 制作并嵌入《从几率到概率》，按上表关联公式，融合正文并保留 C 独立入口。 | `a-odds` 之后、`b-link` 之前 | 比较最后两段的概率间距，再解释取对数为什么能把乘法变成加法。 隐去模块标题连读，收起数学说明后仍能完成判断。 |
