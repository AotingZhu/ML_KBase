# 多分类策略（model-multiclass-strategy） · 06-2 交接

## 本轮已完成

四个工单去向只能选一个，二分类器怎样分工？固定甲物流、乙退款、丙账号、丁其他，按首要诉求单选。OvR 分数与 OvO 胜负来自两套假想模型。平票时仅为演算采用甲乙丙丁的预定顺序。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/`、`handoff.md`。公式源码见下表。普通配图尚待制作。

## 建议阅读顺序

`a-route` → `a-panel` → `b-rest` → `a-sum` → `b-pairs` → `a-draw` → `b-choice`

在下列正文段落就近引用 C 中的公式，避免重复排印。

| 正文锚点 | 公式锚点 | 源码 | 随式说明 |
|---|---|---|---|
| `b-rest` | `formula-rest` | `latex/rest.tex` | `c-rest` |
| `b-pairs` | `formula-pairs` | `latex/pairs.tex` | `c-pairs` |
| `b-choice` | `formula-cost` | `latex/cost.tex` | `c-cost` |

C 独立查阅顺序为 `formula-rest` → `c-rest` → `formula-pairs` → `c-pairs` → `formula-cost` → `c-cost`。

## 普通配图设计

### 《四个问题和六场对决》 · A 模块

由 06-6 放在 `a-panel` 之后、`b-rest` 之前。左侧画四行训练标签，每行突出一个正类、其余为负类。右侧画四个节点、六条无向边，边只表示参赛组合。高亮一张丙类训练单参与的四行和三条边，旁注预测时仍参加全部六场。

沿甲所在行引入 OvR 的训练，保留右侧甲乙边供后文解释为何排除丙丁训练单。

## 后续工作与验收

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-4 | 用四个得分和按编号排列的六个胜者分别实现取最大与计票，显式返回同票名单。 | `formula-rest`、`formula-pairs`、`a-draw` | OvR 选甲，OvO 先返回甲乙再按约定选甲，票数总和为 6。 |
| 06-5 | 比较独立 OvR、成对投票和联合 softmax 对输出的约束，并试算十类模型数。 | `a-sum`、`b-choice`、`formula-cost` | 区分概率归一与校准，得到 10 个 OvR 和 45 个 OvO 模型，不能凭模型数推断训练耗时。 |
| 06-6 | 制作并嵌入《四个问题和六场对决》，按上表关联公式，融合正文并保留 C 独立入口。 | `a-panel` 之后、`b-rest` 之前 | 沿甲所在行引入 OvR 的训练，保留右侧甲乙边供后文解释为何排除丙丁训练单。 隐去模块标题连读，收起数学说明后仍能完成判断。 |
