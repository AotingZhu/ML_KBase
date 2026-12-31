# ml-generalization-error · 泛化误差

## 一、已有成果与教学主线

核对基准为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下路径相对于本知识点目录。

用 20 个点的弯曲拟合说明记忆训练数据的局限。训练与验证误差分别为 A 的 0.5、1.2 和 B 的 0.8、0.9。验证结果支持 B，但总体风险仍取决于目标分布。

## 二、建议阅读顺序与公式位置

按下列顺序连读 `modules/A.json` 与 `modules/B.json`，隐藏管理标题。

- **A · 直觉理解**　A `a-gap` → A `a-judge`
- **B · 原理理解**　B `b-definition` → B `b-gap` → B `b-condition`

`modules/C.json` 保持独立查阅。下表为 06-6 建议的就地解释位置，引用同一份源码。

| 建议位置 | 数学基础锚点 | 公式源码 | 就地解释重点 |
|---|---|---|---|
| B `b-definition` 后 | C `formula-risk` | `latex/risk.tex` | 明确新样本期望的取值对象 |
| B `b-definition` 后 | C `formula-empirical-risk` | `latex/empirical-risk.tex` | 与训练集有限平均对照 |
| B `b-gap` 后 | C `formula-gap` | `latex/gap.tex` | 把真正的泛化差距和观测差距分开 |

## 三、逐图衔接

**待制图《排名为何颠倒》**　由 06-6 制作，插在 A `a-judge` 之后、B `b-definition` 之前。

以同一损失纵轴连接 A、B 各自的训练和验证值，标出 0.7 与 0.1 的差。训练占优的 A 在验证集落后，下一段区分训练统计量和未来风险。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-5 | 对照同分布抽样和部署分布漂移 | C `formula-risk`、C `formula-empirical-risk`、C `formula-gap` | 说明哪一种情况下验证集平均损失仍可代表目标风险，以及反复选模的影响。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《排名为何颠倒》，按第二节穿插公式。 | A `a-judge` → B `b-definition`，结合 06-5 的核对结果 | 区分 A 中的验证集比较与 C 中独立测试集的单独算例，避免用一次观察断言 B 必然更优。收起 C 后连读，图中的判断能由相邻正文解释。 |
