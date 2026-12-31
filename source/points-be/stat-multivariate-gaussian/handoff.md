## 本轮已完成

- ID：`stat-multivariate-gaussian`，名称：多元高斯分布。
- 核心问题：如何用均值、方差和协方差描述多维点云及其异常程度？
- 主例：二维均值(0,0)，先用 I₂，再改变第一维方差。
- 关键符号：x、μ∈R^d、Σ∈R^{d×d}、|Σ|、Σ^{-1}、d_M²。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A 的 `a-ellipse`、`a-covariance`、`a-judgment` → B 的 `b-definition`、`b-density` → C 的 `c-density`、`c-covariance`、`c-example` → B 的 `b-conditional`。

## 逐图说明

建议 06-6 在 A 的 `a-ellipse` 后制作二维等密度椭圆图，显示改变协方差后椭圆旋转和拉伸。图上标出均值、坐标轴和一条等 Mahalanobis 距离曲线。图后接 B 的 `b-density`。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导密度归一化常数和二次型 | C 的 `c-density` | 检查维度、正定条件与行列式 |
| 06-3.2 | 复算 I₂ 与方差 9 的距离 | C 的 `c-example` | 保持均值和坐标说明一致 |
| 06-3.3 | 设计协方差变化动态 | A 的 `a-covariance` | 椭圆旋转、伸缩与矩阵同步 |
| 06-3.4 | 制作等密度椭圆图 | A 的 `a-ellipse`、B 的 `b-density` | 图中轴向与协方差关系正确 |
| 06-4 | 用代码计算密度和 Mahalanobis 距离 | C 的 `c-density` | 先检查 Σ 对称正定，避免不可逆 |
| 06-5 | 比较独立高斯与相关高斯、协方差与相关系数 | C 的 `c-covariance` | 说明尺度影响和单位差别 |
| 06-6 | 融合椭圆图、公式和异常判断 | A、B、C 锚点 | 保留密度与概率的区别 |
| T18B | 支持 μ、Σ 参数调节 | C 的 `c-density` | 重新绘制等密度线并更新数值 |
