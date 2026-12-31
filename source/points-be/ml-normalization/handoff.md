# ml-normalization · 归一化

## 一、已有成果与教学主线

核对基准为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下路径相对于本知识点目录。

身高与收入说明单位差异，单列 (2,4,6) 专门解释最小最大缩放。训练范围映至 [0,1]，测试值 8 映至 1.5。标准化另用均值与标准差，不限定输出区间。

## 二、建议阅读顺序与公式位置

按下列顺序连读 `modules/A.json` 与 `modules/B.json`，隐藏管理标题。

- **A · 直觉理解**　A `a-scale` → A `a-judgment`
- **B · 原理理解**　B `b-definition` → B `b-methods` → B `b-leakage`

`modules/C.json` 保持独立查阅。下表为 06-6 建议的就地解释位置，引用同一份源码。

| 建议位置 | 数学基础锚点 | 公式源码 | 就地解释重点 |
|---|---|---|---|
| A `a-judgment` 后 | C `formula-minmax` | `latex/minmax.tex` | 标出训练端点与正分母 |
| B `b-methods` 后 | C `formula-standard` | `latex/standard.tex` | 对照标准差刻度 |
| B `b-methods` 后 | C `formula-target-range` | `latex/target-range.tex` | 将单位区间换到指定上下限 |

## 三、逐图衔接

**待制图《测试点为什么越界》**　由 06-6 制作，插在 A `a-judgment` 之后、B `b-definition` 之前。

用对齐数轴连接 2、4、6、8 与 0、0.5、1、1.5，着色只覆盖训练段。保持训练端点才能看到外推，下一段说明尺度参数的来源。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-4 | 在训练列拟合后对测试值 8 执行同一变换 | C `formula-minmax`、C `formula-standard`、C `formula-target-range` | 复现 1.5，测试最大值不得改写训练端点，常数列须单独处理。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《测试点为什么越界》，按第二节穿插公式。 | A `a-judgment` → B `b-definition`，结合 06-4 的核对结果 | 把身高收入的两列示意与单列算例分开，说明越界不等于需要重新拟合或自动截断。收起 C 后连读，图中的判断能由相邻正文解释。 |
