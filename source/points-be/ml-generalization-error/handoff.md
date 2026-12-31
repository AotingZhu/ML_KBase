# ml-generalization-error · 泛化误差

## 一、已有成果与教学主线

用曲线记住 20 个点引出新样本误差，再用 A、B 的训练与验证损失选模型。固定训练集 S 后，R 是同分布独立新样本的期望，验证结果只提供估计。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-gap` → A `a-judge` → B `b-definition` → B `b-gap` → B `b-condition`

数学基础从 C `c-setup` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `formula-risk` | `latex/risk.tex` | B `b-definition`，固定模型后对新样本取期望 |
| C `formula-empirical-risk` | `latex/empirical-risk.tex` | B `b-definition`，训练均值使用 S 内观测 |
| C `formula-gap` | `latex/gap.tex` | B `b-gap`，总体风险减训练风险 |

## 三、逐图衔接

**《训练领先为何会反转》**（待 06-6 制作）放在 A `a-judge` 之后。画两组同尺度柱，A 标 0.5→1.2，B 标 0.8→0.9，起点训练、终点验证。看出验证更支持 B。

接到 B `b-definition`，解释验证值为何不能直接当成真实风险。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.2 | 分别算验证减训练的观测差值 | A `a-judge`、C `formula-risk`、C `formula-empirical-risk`、C `formula-gap` | A 为 0.7，B 为 0.1。图例注明观测差值，收尾交代分布漂移限制。将核对结果交给 06-6。 |
| 06-5 | 区分模型选择用的验证误差与最终测试估计 | A `a-judge`、C `formula-risk`、C `formula-empirical-risk`、C `formula-gap` | A 的 1.2 属于验证示例，C 另以 1.2 示范独立测试估计，不将两集混为同一批。 |
| 06-6 | 制作并嵌入《训练领先为何会反转》，按第二节穿插公式，保留 C 独立入口 | A `a-judge` → B `b-definition`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中看出验证更支持 B。 |
