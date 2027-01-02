# ml-hyperparameter-tuning｜超参数选择

## 一、已有成果与教学主线

核心问题是如何选择训练前控制量而不把验证或测试数据泄漏进训练。主线使用树深 2 与树深 20 的欠拟合、过拟合对照，再用验证损失 0.82、0.76、0.79 选择候选设置。关键对象是候选集合 Λ、超参数 λ、训练参数 θ̂_λ、验证集大小 m 和折数 K。

## 二、建议阅读顺序与公式位置

1. A｜a-choice → A｜a-procedure → B｜b-definition → B｜b-split → B｜b-risk。
2. C｜c-notation、c-validation 使用 latex/validation-risk.tex，C｜c-kfold 使用 latex/cv.tex，C｜c-example 使用 latex/argmin.tex。C 保持独立查阅。

## 三、逐图衔接

- 图 1 放在 A｜a-procedure 后，画训练集、验证集、测试集分工，承接 B｜b-definition。
- 图 2 放在 B｜b-split 后，画候选 λ 的验证损失曲线和最低点，承接 B｜b-risk。
- 图 3 放在 C｜c-kfold 后，画 K 折轮换和平均值，保持 K、R_k(λ) 记号一致。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
06-3.1|推导验证风险、argmin 选择和 K 折平均|C｜c-validation、c-kfold 及 3 个 latex 文件|明确 λ 是选择变量，θ̂_λ 是训练输出
06-3.2|固定 Λ、m、K，复算三候选验证损失|C｜c-example|选择第二候选且不使用测试集
06-3.3|设计超参数变化时训练、验证损失及选择结果的动态过程|A｜a-choice、B｜b-risk|能观察欠拟合、过拟合和最低点
06-3.4|设计数据分工、验证曲线和 K 折轮换图|A｜a-procedure、B｜b-split|每份数据用途清晰
06-5|比较网格搜索、随机搜索、交叉验证及测试集重复使用风险|B｜b-risk|给出选择依据和反例
06-6|连读 A｜a-choice→a-procedure→B｜b-definition，插入数据分工图后进入 B｜b-split，保留 C 独立查阅|A、B 锚点及 C 公式|页面保持先分工、再选择、后评估
T18B|实现候选 λ、验证损失和 K 折平均复算|C｜c-validation、c-kfold、c-example|改变候选或折数后最优 λ 同步更新
