# stat-bernoulli · 伯努利分布 · 06-2 交接

## 已完成

`stat-bernoulli`

一条请求永远只记 0 或 1，为什么能报 0.2？事件为请求超时。先给定总体概率 p＝0.2，再独立讨论用五条记录 (0,1,0,0,1) 估计未知 p。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、下表列出的公式源码及本文件。普通图已完成教学设计，尚待 06-6 制作。

## 正文与公式

A、B 连读顺序为 `a-lamp` → `b-law` → `a-guess` → `b-mean` → `a-sample` → `b-repeat`。

按下表在相应段落提供公式查阅入口，C 可单独展开，顺序为 `c-table` → `c-mass` → `c-param` → `c-moments` → `c-predict` → `c-sample` → `c-likelihood`。

| 正文位置 | C 公式锚点 | 源码 |
|---|---|---|
| `b-law` | `c-mass` | `latex/mass.tex` |
| `a-guess`、`b-mean` | `c-moments` | `latex/moments.tex` |
| `a-sample`、`b-repeat` | `c-sample` | `latex/sample.tex` |

## 图文衔接

**灯的状态和均值**（A，a-guess 后、b-mean 前）。分别在 0、1 画高度为 0.8、0.2 的概率柱，横轴下用独立标记指出重心 0.2，不在此处画第三根柱。让读者分清柱高与横坐标，再接 b-mean 的加权平均。

## 后续工作

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从两项加权和推最优常数 | c-mass、c-moments，a 为实数 | 展开并配方，说明多出的平方项和两个确定性端点 |
| 06-4 | 枚举五次请求所有二元序列 | c-sample、c-likelihood，固定 p＝0.2 | 指定序列概率 0.02048，恰有两次为 0.2048，全部序列概率和为 1 |
| 06-5 | 比较独立和完全同步的五盏灯 | b-repeat，每盏边际 p＝0.2 | 同步时总数只可能为 0 或 5，解释为何单条分布不足以推出总数分布 |
| 06-6 | 制作灯的状态和均值并串联预测与估计 | a-guess → b-mean → a-sample | 0.2 的位置与柱高标在不同轴上，切换到样本时突出 0.4 是估计值 |
