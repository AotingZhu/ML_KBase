# ml-hinge-loss｜合页损失

## 一、已有成果与教学主线

核心问题是分类分数不仅要分对，还要离边界有安全余量。主线使用 y=+1 时分数 2、0.3、−1 的对照，贯穿带符号间隔 m=ys。已写明 m<0 表示分错，0≤m<1 表示分对但间隔不足，m≥1 时损失为 0。条件是二分类标签采用 ±1 编码，边界为 s=0，阈值为 1。

## 二、建议阅读顺序与公式位置

1. A｜a-margin → A｜a-judge → B｜b-definition → B｜b-mechanism → B｜b-limit。
2. C｜c-margin、c-piecewise 对应 latex/definition.tex、latex/piecewise.tex。
3. C｜c-average 对应 latex/average.tex，C｜c-example 核对两个间隔示例。C 保持可独立查阅。

## 三、逐图衔接

- 图 1 放在 A｜a-margin 后，画间隔 m=ys 与损失的折线，标出 m=0、m=1，承接 A｜a-judge。
- 图 2 放在 B｜b-mechanism 后，画 s=0 分类边界和正负类别方向，承接 B｜b-limit。
- 图 3 放在 C｜c-example 后，标注 m=0.3、m=1.5 及损失 0.7、0，保持标签编码 ±1。

## 四、按步骤交接待办

| 接手步骤 | 具体待办 | 输入依据与位置 | 预期成果及验收标准 |
|---|---|---|---|
06-3.1|从 m=ys 推导分段式并说明 m=1 处左右导数不同|C｜c-margin、c-piecewise 及 definition.tex、piecewise.tex|不把折点写成普通可导点
06-3.2|固定 y、阈值 1 和分数 s，复算 0.3、−1.5 示例|A｜a-margin、C｜c-example|间隔和损失逐项可复算
06-3.3|设计改变分数时带符号间隔和损失的动态变化|A｜a-judge、B｜b-mechanism|间隔达到 1 后损失保持 0
06-3.4|设计分段损失曲线和分类边界图|C｜c-piecewise、B｜b-mechanism|区分分数、间隔和损失
06-5|比较合页、0-1 和逻辑损失的间隔奖励、概率解释和可导性|B｜b-definition、b-limit|给出适用边界
06-6|连读 A｜a-margin→a-judge→B｜b-definition，插入间隔曲线后承接 B｜b-mechanism，保留 C 独立查阅|A、B 锚点及 3 个公式文件|公式、曲线和文字不重复定义
T18B|实现修改分数、标签和阈值后的损失复算|C｜c-average、c-example|反馈显示间隔、分段区域和损失
