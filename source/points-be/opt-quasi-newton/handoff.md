# opt-quasi-newton · 拟牛顿法

## 一、已有成果与教学主线

碗形目标 2w² 上从位置 2 到 1，梯度 8 到 4。由位移 s 与梯度差 y 估计逆曲率 M。多维仅获得一个方向的信息，需用历史和曲率条件约束更新。

核对版本为 `main` 的 `20b5a22b6635bd9d4872f0ae7d528ce13c0eee4d`。以下为后续编排建议。

## 二、建议阅读顺序与公式位置

A `a-clue` → A `a-secant` → B `b-direction` → B `b-matrix` → B `b-loop` → B `b-guard`

数学基础从 C `c-question` 起可独立查阅。下表按讲解位置列出可就地引用的公式，路径相对于本知识点目录。

| C 公式锚点 | 源码 | 建议穿插处及解释重点 |
|---|---|---|
| C `c-direction` | `latex/direction.tex` | B `b-direction`，由 M 算方向，接受步长后再计差分 |
| C `c-secant` | `latex/secant.tex` | B `b-matrix`，逆近似满足 My=s |
| C `c-bfgs` | `latex/bfgs.tex` | B `b-loop`，在 C 展开逆 BFGS 更新，先核对正曲率 |

## 三、逐图衔接

**《割线估计哪一个量》**（待 06-6 制作）放在 A `a-secant` 之后。横轴位置、纵轴梯度，连 (2,8) 和 (1,4) 并延至原点。标 Δw=−1、Δg=−4，观察割线斜率 4 与逆比例 1/4。

接到 B `b-direction`，将逆比例作用于当前梯度，区分曲率与逆曲率。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|
| 06-3.1 | 用逆 BFGS 更新式乘 y 检查割线条件 | B `b-matrix`、C `c-direction`、C `c-secant`、C `c-bfgs` | 验证新 M 将 y 映为 s，先交代正曲率与分母非零。 |
| 06-3.2 | 固定一维观测，复算 y 与 s 的内积及下一方向 | B `b-matrix`、C `c-direction`、C `c-secant`、C `c-bfgs` | 内积 4，M=1/4，方向 −1。衔接多维时不宣称一次观测恢复整个海森矩阵，非正内积转入保护措施。将核对结果交给 06-6。 |
| 06-6 | 制作并嵌入《割线估计哪一个量》，按第二节穿插公式，保留 C 独立入口 | A `a-secant` → B `b-direction`，以及 06-3.2 的核对结果 | 收起 C 后连读，能从图中区分曲率 4 与逆曲率 1/4。 |
