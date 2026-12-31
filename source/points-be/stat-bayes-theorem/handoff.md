# stat-bayes-theorem · 贝叶斯定理 · 06-2 交接

## 已完成

`stat-bayes-theorem`

报警后有多少件真的不合格？以一万件的理论频数解释逆向条件化，固定检出率 90%、误报率 5%，将不合格率从 1% 改为 10%。A 表示报警，D 表示不合格。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、下表列出的公式源码及本文件。普通图已完成教学设计，尚待 06-6 制作。

## 正文与公式

A、B 连读顺序为 `a-alarm` → `a-trays` → `b-reverse` → `b-update` → `a-transfer` → `b-evidence`。

按下表在相应段落提供公式查阅入口，C 可单独展开，顺序为 `c-events` → `c-bayes` → `c-joint` → `c-total` → `c-rates` → `c-odds` → `c-factor`。

| 正文位置 | C 公式锚点 | 源码 |
|---|---|---|
| `b-reverse`、`b-update` | `c-bayes` | `latex/bayes.tex` |
| `a-trays`、`b-update`、`a-transfer` | `c-total` | `latex/total.tex` |
| `b-evidence` | `c-odds` | `latex/odds.tex` |

## 图文衔接

**报警箱的两条来路**（A，a-trays 与 b-reverse 之间）。左右标出两个盘子的总数 100、9900，箭头只表示报警件流入箱内，标出 90% 与 5% 各自所属的盘子。箱内按 90∶495 分段，总数 585。让读者圈出同一批 90 件，随后由 b-reverse 解释为何分母已换。

## 后续工作

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 用联合概率两种写法得到逆向条件概率 | c-bayes、c-total，先验在开区间内 | 展开两类报警来源，明确分母为零时不能更新 |
| 06-3.2 | 固定检出率、误报率复算不同先验 | c-total、a-transfer，π 取 1%、10% | 输出报警率 5.85%、13.5% 以及后验 2/13、2/3 |
| 06-3.4 | 展示先验到后验的非线性变化 | b-evidence、c-total，复用 06-3.2 两点 | 横轴先验、纵轴后验，与对角线对照，标出 π＝1/19 时后验恰为一半 |
| 06-5 | 比较多次报警能否连续乘 18 | c-odds、b-evidence，区分重复读取同一信号和给定类别下独立的复检 | 说明完全重复的证据不改变第一次的后验，独立且同条件才可重复用原似然比 |
| 06-6 | 制作报警箱的两条来路并衔接换线判断 | a-trays → b-reverse，a-transfer 后接 b-evidence | 盘子与箱子各标分母，保留理论频数说明，赔率与概率分开标注 |
