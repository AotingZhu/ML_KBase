# opt-quasi-newton · 拟牛顿法

## 一、已有成果与教学主线

f(w)=2w²，从 2 走到 1，梯度从 8 降到 4，由位移 s 与梯度差 y 恢复逆曲率 1/4。多维时单个割线条件不足以决定 M。

## 二、建议阅读顺序与公式位置

A `a-clue` → A `a-secant` → B `b-direction` → B `b-matrix` → B `b-loop` → B `b-guard`

C 可独立查阅。下表给出主线中适合就地解释的公式。

| 建议位置 | C 锚点 | 本点源码 | 就地解释 |
|---|---|---|---|
| B `b-loop` 后 | C `c-direction` | `latex/direction.tex` | 迭代方向 |
| B `b-direction` 后 | C `c-secant` | `latex/secant.tex` | 割线条件 |
| B `b-matrix` 后 | C `c-bfgs` | `latex/bfgs.tex` | 逆 BFGS |

## 三、逐图衔接

**梯度读数的割线**（待制，06-6）。A `a-secant` 后，接 B `b-direction`。横轴 w、纵轴梯度，连接 (2,8)、(1,4)，标斜率 4 与横截距 0。由剩余梯度反推下一步。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 检查逆 BFGS 右乘 y 的结果并核对一维比例 | B `b-matrix`，C `c-direction`、C `c-secant`、C `c-bfgs` | s=−1、y=−4、内积 4、M=1/4，非正曲率不能照搬。 |
| 06-6 | 制作并嵌入《梯度读数的割线》，按上表穿插公式 | A `a-secant` → B `b-direction`，参考 06-3.1 的核对结果 | 区分梯度割线和函数值割线，说明正定保护条件。收起 C 后仍能解释图中判断。 |
