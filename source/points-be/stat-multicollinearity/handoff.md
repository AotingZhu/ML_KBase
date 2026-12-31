## 本轮已完成

- ID：`stat-multicollinearity`，名称：多重共线性。
- 核心问题：为什么整体预测可用，而单个回归系数却不稳定？
- 主例：两个几乎重复的温度传感器预测能耗。
- 关键符号：X 为设计矩阵，β 为系数，R_j² 为特征对其余特征的回归决定系数。
- 已生成：`modules/A.json`、`modules/B.json`、`modules/C.json`、`latex/formulas.tex`。本轮未制作图片。

## 建议阅读顺序

A 的 `a-redundant-features`、`a-prediction-coefficients` → B 的 `b-definition`、`b-mechanism`、`b-diagnosis` → C 的 `c-vif`、`c-variance`、`c-example` → B 的 `b-treatment`。

## 逐图说明

建议 06-6 在 A 的 `a-redundant-features` 后制作二维特征散点图，显示两列特征沿窄带排列，并在旁边对比系数扰动前后。图后衔接 B 的 `b-mechanism`。图中不要暗示相关性本身证明因果。

## 按步骤列出待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
| 06-3.1 | 解释 XᵀX 接近奇异如何放大方差 | B 的 `b-mechanism`、C 的 `c-variance` | 关联矩阵条件与系数不稳定 |
| 06-3.2 | 复算 VIF 示例 | C 的 `c-example` | 输出 10 与 100，注明仅为诊断线索 |
| 06-3.4 | 设计特征散点与系数对照图 | A 的 `a-redundant-features` | 区分预测稳定性和解释稳定性 |
| 06-4 | 用代码计算相关矩阵和 VIF | B 的 `b-diagnosis` | 明确训练数据范围，避免数据泄漏 |
| 06-5 | 比较删特征、PCA 与岭回归 | B 的 `b-treatment` | 说明预测和解释目标的取舍 |
| 06-6 | 融合散点图和矩阵解释 | A、B、C 锚点 | 图文不把阈值当定律 |
| T18B | 提供特征相关程度调节或数据切换 | C 的 `c-vif` | 系数、VIF 和预测误差同步更新 |
