# stat-correlation · 相关系数 · 06-2 交接

## 已完成

`stat-correlation`

已知偏移量即可准确预测损失，为何 Pearson 相关为零？固定五对观测，x 依次为 −2、−1、0、1、2，先取 y＝x²，再改为 x²＋x。区分样本系数 r 和总体参数 ρ。

已写入 `modules/A.json`、`modules/B.json`、`modules/C.json`、下表列出的公式源码及本文件。普通图已完成教学设计，尚待 06-6 制作。

## 正文与公式

A、B 连读顺序为 `a-curve` → `a-balance` → `b-cancel` → `b-angle` → `a-tilt` → `b-limits`。

按下表在相应段落提供公式查阅入口，C 可单独展开，顺序为 `c-data` → `c-center` → `c-coords` → `c-pearson` → `c-compute` → `c-population` → `c-pop`。

| 正文位置 | C 公式锚点 | 源码 |
|---|---|---|
| `a-balance`、`b-cancel` | `c-center` | `latex/center.tex` |
| `b-cancel`、`b-angle`、`a-tilt` | `c-pearson` | `latex/pearson.tex` |
| `b-limits` | `c-population` | `latex/population.tex` |

## 图文衔接

**五点的正负贡献**（A，a-balance 后、b-cancel 前）。横轴偏移量，纵轴损失，画出五点并用虚线标 x＝0、y＝2。各点旁标乘积 −4、＋1、0、−1、＋4，正负同时使用符号和颜色。引导比较左右等距点，再由 b-cancel 加总。不要把五维向量夹角画成平面散点夹角。

## 后续工作

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 从样本协方差归一化到余弦 | c-center、c-pearson，两样本方差均正 | 约去共同的 n−1 因子，用柯西不等式给出范围，说明等号要求中心化向量成比例 |
| 06-3.2 | 核算改动前后配对量 | c-compute、a-tilt，固定 x，y＝x² 或 x²＋x | 返回乘积和 0、10 和 y 的离差平方和 14、24 |
| 06-3.4 | 并列展示弯曲关系和线性分量 | 沿用五点的正负贡献与 06-3.2 | 相同坐标轴叠加含截距最小二乘直线 y＝2 与 y＝2＋x，说明直线斜率与相关系数不同 |
| 06-4 | 检验单位变换及常数列 | c-pearson、a-tilt，分别将第二组 y 变为 100y＋3、−y、常数 | 相关依次不变、反号、未定义，保持行配对 |
| 06-5 | 检验零相关与独立性的区别 | c-pop 的五点等概率总体 | 对比 Y＝0 的边际概率 1/5 与给定 X＝0 后的概率 1 |
| 06-6 | 制作五点的正负贡献，将对照图放在改式之后 | a-balance → b-cancel，a-tilt 后接 06-3.4 | 保留五个带符号乘积，区分平面中的 U 形与 b-angle 的向量直角，收束到 b-limits |
