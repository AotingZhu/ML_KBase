# ml-missing-imputation · 缺失值填补

## 一、已有成果与教学主线

核对基准为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下路径相对于本知识点目录。

收入例区分未知与真实零，年龄例引出中位数与分组差异。只用训练折中观测到的值估计 qⱼ，保留原始观测标记 r 和缺失标记 M=1−r。

## 二、建议阅读顺序与公式位置

按下列顺序连读 `modules/A.json` 与 `modules/B.json`，隐藏管理标题。

- **A · 直觉理解**　A `a-missing` → A `a-judge`
- **B · 原理理解**　B `b-definition` → B `b-mechanism` → B `b-condition`

`modules/C.json` 保持独立查阅。下表为 06-6 建议的就地解释位置，引用同一份源码。

| 建议位置 | 数学基础锚点 | 公式源码 | 就地解释重点 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-median` | `latex/median.tex` | 明确取中位数的训练子集 |
| B `b-mechanism` 后 | C `formula-indicator` | `latex/indicator.tex` | 对照 r 与 M 的反向编码 |
| B `b-mechanism` 后 | C `formula-impute` | `latex/impute.tex` | 对照保留与替换两条路径 |

## 三、逐图衔接

**待制图《同一个填补数值能否区分来源》**　由 06-6 制作，插在 A `a-judge` 之后、B `b-definition` 之前。

画训练列的观测值进入中位数计算，验证列只接收 qⱼ，原值等于 qⱼ 和缺失两行分别标 M=0 与 1。相同输入值可来自不同状态，下一段解释统计量在哪里拟合。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-2 单点核实 | 填补公式含 rᵢⱼXᵢⱼ，若缺失以 NaN 表示，乘零仍为 NaN。请核实该式仅作分支简写并明确原值缺失时的求值约定。 | `modules/C.json` · C `formula-impute` · `latex/impute.tex` | 核实缺失分支不读取缺失数值，观测分支保持原值。如需修正，仅回到 06-2 修正此点，确认后再交 06-6。 |
| 06-4 | 训练折拟合后按掩码选择原值或 qⱼ | C `formula-indicator`、C `formula-median`、C `formula-impute` | 验证值变化不得改变 qⱼ，原始缺失处仍输出 M=1，避免用 0 乘 NaN 实现选择。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《同一个填补数值能否区分来源》，按第二节穿插公式。 | A `a-judge` → B `b-definition`，结合 06-4 的核对结果 | 收入例只解释语义，年龄例才引出估计方法，缺失标记应在替换前取得。收起 C 后连读，图中的判断能由相邻正文解释。 |
