# stat-multivariate-gaussian · 多元高斯分布

## 本轮已完成

- ID：`stat-multivariate-gaussian`，名称：多元高斯分布。
- 核心问题：如何用均值、方差和协方差描述多维点云及其异常程度？
- 主例：二维均值(0,0)，先用 I₂，再改变第一维方差。
- 关键符号：x、μ∈R^d、Σ∈R^{d×d}、|Σ|、Σ^{-1}、d_M²。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A `a-ellipse` → A `a-covariance` → A `a-judgment` → B `b-definition` → B `b-density` → B `b-conditional`

C 可独立查阅，文字顺序为 `c-symbols` → `c-density` → `c-covariance` → `c-example`。在 B `b-density` 后取 C `c-formulas`（`latex/formulas.tex`）中的对应关系，解释密度和马氏距离。

## 逐图说明

**等距离的椭圆**（待制）。06-6 在 A `a-ellipse` 后嵌入，接 A `a-covariance`。固定 μ=(0,0)，画 I₂ 和 diag(9,1) 的等马氏距离线，标点 (3,4) 的距离平方 25→17。单改对角元只拉伸，另有非零协方差才示意旋转。接着辨认协方差方向。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 推导密度归一化常数和二次型 | C 的 `c-density` | 检查维度、正定条件与行列式 |
| 06-3.2 | 复算 I₂ 与方差 9 的距离 | C 的 `c-example` | 保持均值和坐标说明一致 |
| 06-3.3 | 设计协方差变化动态 | A 的 `a-covariance` | 椭圆旋转、伸缩与矩阵同步 |
| 06-3.4 | 制作等密度椭圆图 | A 的 `a-ellipse`、B 的 `b-density` | 图中轴向与协方差关系正确 |
| 06-4 | 用代码计算密度和 Mahalanobis 距离 | C 的 `c-density` | 先检查 Σ 对称正定，避免不可逆 |
| 06-5 | 比较独立高斯与相关高斯、协方差与相关系数 | C 的 `c-covariance` | 说明尺度影响和单位差别 |
| 06-6 | 融合椭圆图、公式和异常判断 | A `a-ellipse` → A `a-covariance`，C `c-formulas` | 保留密度与概率的区别 |
| T18B | 支持 μ、Σ 参数调节 | C 的 `c-density` | 重新绘制等密度线并更新数值 |
