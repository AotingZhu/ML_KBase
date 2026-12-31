# stat-conditional-probability · 条件概率 · 06-2 交接

## 已完成

`stat-conditional-probability`

限定抽取范围后，概率的分母如何变化？从 100 张订单等概率抽一张，A 表示次日送达，B 表示加急。加急 20 张中次日达 16 张，普通 80 张中次日达 24 张。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、下表列出的公式源码及本文件。普通图已完成教学设计，尚待 06-6 制作。

## 正文与公式

A、B 连读顺序为 `a-order` → `a-filter` → `b-normalize` → `a-turn` → `b-weight` → `b-depend`。

按下表在相应段落提供公式查阅入口，C 可单独展开，顺序为 `c-space` → `c-conditional` → `c-events` → `c-partition` → `c-sum` → `c-independent` → `c-criterion`。

| 正文位置 | C 公式锚点 | 源码 |
|---|---|---|
| `a-filter`、`b-normalize`、`a-turn` | `c-conditional` | `latex/conditional.tex` |
| `b-weight` | `c-partition` | `latex/partition.tex` |
| `b-depend` | `c-independent` | `latex/independent.tex` |

## 图文衔接

**同一格的两种分母**（A，a-turn 之后、b-weight 之前）。并排放两张相同计数表，行是加急与普通，列是次日达与其他，四格按行填 16、4 和 24、56，补行列合计。左表强调加急行的 20，右表强调次日达列的 40，交叉格 16 颜色保持一致。读者沿行列各算一次，下一段用普通行补回总体。

## 后续工作

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从交集拆分得到加权还原 | c-conditional、c-partition，条件组概率均正 | 指出两个交集不重叠，分别乘回各组权重 |
| 06-4 | 按两个方向归一化订单计数表 | a-turn、b-weight，使用同一格的两种分母中的四个数 | 行条件为 0.8，列条件为 0.4，空条件组返回未定义且不填零 |
| 06-5 | 比较等概率抽订单与等概率先选组 | b-weight、b-depend，组内仍均匀 | 算出 0.40 与 0.55，说明改抽样权重不能识别加急的因果效应 |
| 06-6 | 制作同一格的两种分母，安排遮盖顺序 | a-turn → b-weight → b-depend | 加急行与次日达列可独立辨认，说明两次 40% 的对象，保留零分母边界 |
