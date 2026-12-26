# T07B 制作端静态编译

从仓库根目录运行。首次输出须指向尚不存在的目录，父目录已存在且在输入树外。每次独立生成，失败返回非零退出码，标准错误给出阶段、资源或 ID 和原因。只在校验成功后把暂存目录改名为目标。不会改源目录、公共外壳或已有输出。

```sh
node build/compile.cjs build/fixtures/source /tmp/mlkb-before
node build/compile.cjs build/fixtures/source /tmp/mlkb-after build/fixtures/replacement/test-a
node build/check.cjs
```

参数依次为完整源码树、新输出目录、可选的整点替换目录。替换目录名须与树中已有的原 ID 精确一致。若已在树中原位替换，也可把该目录作为第三参。程序整目录取代原点，绝不以旧文件补缺。两种方式都重读全树、重排全部公式、重跑校验、重建所有派生数据。产物比较用 package/ 各相对路径的字节摘要。外层 audit.json 另记替换 ID、全量影响范围、输入与构建规则 SHA-256、各阶段、文件摘要和离线检查方式。

## 本地工具

本次使用 Node 24.22.3、Playwright 1.62.1 与 /usr/bin/chromium（可用 CHROMIUM 指定本地可执行文件），Python 3.12.14、PyMuPDF 1.26.6、pdfLaTeX（standalone、amsmath、amssymb）。制作环境预置，离线运行时无需这些工具。没有下载、安装或随包交付第三方依赖。使用受信任、经过审核的本地脚本和数学材料。静态检查与浏览器试载不能替代代码审查。

## 生产规则

- 源码树根的 catalog.json 含 T03 的 points 和 positions、工程 relations 与 ratings 构建函数的原始输入数组。可选 features 按依赖顺序列出 runtime 下的通用经典脚本 {id,src}。样例只接入已有 copy。入口和引导锁定已读 T01 版本，外壳若变更需重新核对。公共模板仅写入生成目录，保持六个既有加载阶段。
- [单点文件](../source/points/README.md) 采用 T06 和 [T07A](../handoff/T07A/协议.md) 数据形状。每个模块一份 JSON。必备客观例外由 T06 原因生成正文。按需未触发且无材料时省略。声明材料必须可读取，D 须有步骤，E 须有图形或演示，F 须有代码。内容真实性、例外充分性、标注完整性由材料审核负责。
- text.source 存连续原文。marks 依据 UTF-16 区间升序标注，style 只作样式边界，mention 指向其他共享详情。逐页扫描模块、步骤正文和依据，每个目标只取首个 mention。D 内 formula、theorem 每次各核目标。重合时保留两类核对记录，视图可共用链接。不按名称猜测引用。spans 对应生成后 point 或 detail 的字段路径和偏移，标题字段各自独立。
- code、latex 片段用 file 代替 source，分别从本点 code/、latex/ 逐字符读取。latex.display 为点内唯一的显示键，模块 graphic 为 resources/ 下的 SVG 文件名。公式使用数学片段，可带常见外层数学定界符。graphics.py 限定数学命令，禁止文件读写命令和 shell escape，不支持的排版或嵌套资源拒收。保留完整原文，显示用 PDF 字形路径转出的内联 SVG。图形支持几何、路径、渐变、剪裁与片内引用，禁外链、样式、脚本、外部对象和字体。
- T06.parameters 对应 compute，demoControls 对应 demo。声明集合与清单逐点相等，每项一个函数表达式，装入同一 MLKB.points.get(id)。输出文件名由原 ID 的 UTF-8 SHA-256 决定，注册键始终为原 ID。参数定义须有唯一 id 与 default。受控函数只验证注册形状，不承担正式计算、控件或演示行为。
- 生成包仅含 index.html 与 assets/。数据在 MLKB.data.get(key) 读取。catalog、locations 提供身份和位置索引，edges 为含来源的有效边，grades、requirements 为逐点评分及覆盖记录，details、parameters、graphics 以点为单位。targets 为 T07A 协议实例，records、anchors、links 为全文、定位和链接数组。T01 启动逐个解析链接和定位片段。通用功能如有 start 注册，则将首个目标交给它。受控入口仅显示加载状态。
- 对每个 {id,key,svg} 使用 MLKB.data.get("inline")(svg) 获得新的内联节点，静态图直接挂载。动态或图谱脚本每次也调用这个工厂，再依据状态更新本次节点。不要复制已挂载节点。工厂逐次改写 ID、href、url(#…) 并核对片内目标。
- 在全新离线浏览上下文试载，复核清单请求、启动、逐点注册、同图两次嵌入和改写后的引用。若管理策略明确封锁 file 协议，使用 Playwright 从硬盘精确清单拦截回放，关闭网络且不启服务，记录 offline-replay 和 fileError。此结果只供受控验证，不能证明真实双击成功。其他加载错误均拒收。

## 复核

check.cjs 在临时目录构造替换前、替换后及同输入全量三次独立构建。整包移到中文空格路径并移走旧目录后重测。逐次注入错误，检查非零退出、错误定位、无输出和无暂存残留。可选参数为不存在的证据目录，用于保存替换后包和三份审计。仓库内 controlled/ 仅为此次受控样本，未混入正式数据或最终交付。
