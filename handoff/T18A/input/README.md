# 06 系列资料入口

准备 T18A 时先确定本批知识点 ID，再从[审核登记](index.json)取该点记录。新建任务可直接复制[短提示词](prompts.md)。已有教学文件留在 [source/points](../../../source/points/)，这里只存仓库外的必要材料、审核出处和读取办法。

## 按任务取用

| 本次工作 | 到哪里找 | 能写什么 |
|---|---|---|
| 06 制作 | 本页的存放表、本点覆盖依据及相应前序 | 对应任务授权的本点文件。评审中的版本留在原 PR |
| 06 审核 | 锁定的 PR 提交或指定评论版本 | 审核结论、问题编号和复验意见写在原 PR 评论区 |
| 06 通过后归档 | 原 PR 的逐点结论、最终差异与本点原件 | 在本目录按点补齐必要附件，更新 `index.json` |
| T18A | 任务卡、直接前置、`index.json` 本点记录及所指文件 | 验收通过后按任务卡维护[下游交接清单](../T18A-交接清单.json)与交接证据 |
| T18B、T18C | 各自任务卡、直接前置交接包，包括 T18A 已发布的 `required_files` | 按自身权限实施。不得把本目录中未发布的点当成已验收 |
| T18D | T13、T14、T17 | 按 T18D 任务卡执行，无须读取 06 教学资料 |

## 存放表

下表中 `点目录` 指 `source/points/<id>/`，`附件目录` 指 `handoff/T18A/input/<id>/`。ID 用 T17 正式稳定标识。只在模块或能力适用时提供相应材料。

| 任务 | 点目录中的原件 | 附件目录中的必要补充 |
|---|---|---|
| 06-1 | `coverage.json` 中的判断及依据 | 无 |
| 06-2 | `modules/A.json`、`B.json`、`C.json` 及引用的 `latex/` | 无 |
| 06-3.1 | `modules/D.json` 及引用的 `latex/` | 无 |
| 06-3.2 | `parameters.json` | `06-3.2.md` 记录公式、参数约定、输入输出、容差、边界与拒绝样例、恢复预期 |
| 06-3.3 | `coverage.json` 沿用已核定的演示依据 | `06-3.3.md` 保留完整演示设计、图形语义、初末状态、过程、时序、适用控制、联动与复算 |
| 06-3.4 | `modules/E.json` 及实际引用的 `resources/` | 动态设计沿用 06-3.3 |
| 06-4 | `modules/F.json`、`G.json` 及引用的 `code/` | 仅当原件未含必要的复算记录时补 `06-4.md` |
| 06-5 | `modules/H.json`、`I.json` | 无 |

模块同时维护对应的 `coverage.json → materials`。不移动原件，不往点目录放审核稿或额外说明书。原有正文、公式、代码、图形及参数定义各保留一份。参数基准中的过程核对点不能代替完整演示设计。专属程序与注册留给 T18B。

## 从评论到交接

1. **制作和复审期间**，草稿、问题与整改过程留在原 PR。提交型成果按原任务范围放在分支。纯评论成果标明 ID、阶段、版本、输入 SHA。修改后发新版本，保留被审核版本的定位依据。
2. **审核人按 ID 和阶段给结论**，写明审核提交 SHA，或评论链接、版本与更新时间。列出仍阻断的编号及非阻断事项。同一 PR 中只通过一部分时，逐点区分。合并状态、整改人自检、没有新评论都不能代替通过结论。
3. **归档人按已通过范围登记**。核对最终源文件已进入 main。若审核后有新提交，比较差异，只沿用未变化部分的结论。纯评论材料核对审核指向的确切版本。把下游必需的完整内容从 PR 描述或评论转存到附件目录，保留出处。多点共用条件随每点保留。未通过的材料及历次审核全文留在 PR。
4. **核对后再更新登记**。只改对应 ID 的 `approved`。未通过的修订不覆盖已通过原件。已登记材料发生变化时，旧记录不能证明新版通过。只复查变化及其影响。可一次归档多个已通过的 ID，无须为每次小修单独建归档 PR。
5. **T18A 按本批独立验收**。在任务卡指定的交接摘要、证据索引和 JSON 清单中记录实际范围。将验收通过点需要交给 T18B、T18C 的文件路径逐一写入 `required_files`，包括必要附件及本轮生成的交接依据。对既有批次按 ID 合并、去重，保留其他点的记录。复核路径可读、来源可追溯、离线可用。未核实的点不放行，单批通过不代表全库完成。

以上操作由相应任务触发。没有后台监听，也不会因 GitHub 上出现“通过”字样自动写库。审核任务若只允许评论，归档由获准写入的后续操作执行。

## 最少读取

在仓库根目录使用 Node.js 运行[只读核对工具](check.cjs)，无需安装依赖。

```bash
# 查看登记进度与缺口
node handoff/T18A/input/check.cjs
# 只核对指定点
node handoff/T18A/input/check.cjs math-chain-rule
# 列出尚未登记的正式 ID，供后续分批安排
node handoff/T18A/input/check.cjs --unlisted
# 按阶段计算登记用的内容摘要，不能用来代替审核
node handoff/T18A/input/check.cjs --hash math-chain-rule
# 输出本批待 T18A 核验的文件路径数组，不写入下游清单
node handoff/T18A/input/check.cjs --files math-chain-rule
```

不带 ID 时只核查已登记点。指定 ID 时只读这些点、目录、等级及覆盖规则。未登记清单按 T17 正式目录与已登记 ID 的差集生成，无须扫描所有点目录。多点用空格分隔。`--files` 中任一点不齐则整次不输出路径，按点分开调用可继续核对其余点。普通状态查看允许存在缺件。

离线工具复用 T06 的 `coverage.js`，检查引用、登记和内容变化。它不联网验证评论真伪，不评价数学或教学质量，不自动修改交接状态。只有 GitHub 读取工具时，按同一存放表和本点引用读取原件，缺少本地核验的项目如实注明。大文件按 ID 提取，不必把历次 PR 对话带进新任务。

## 登记格式

在 `index.json → points → <id> → approved → <阶段>` 保存通过结论。参照现有条目，至少写 `decision`（通过）、`reviewed_sha`（完整审核提交，评论成果用输入提交）、`review`（具体通过记录 URL）、`sha256`（上面命令输出的本点本阶段值）。附件写 `archive` 和 `original`，评论版本再写 `version` 和 `updated_at`。记录非阻断问题可用 `note`。已知待核事项可在该点 `notice` 中只保留编号和定位，闭环后再移除。登记时核对摘要所对应的实际内容，不能用重新计算摘要代替复审。

摘要将同阶段的文件按路径排序，按 UTF-8 读取并把 CRLF 转为 LF。06-1 单独核对最终等级和移除 `materials` 后的覆盖行，后续补引用无需重做 06-1。历史五点的 `legacy_coverage` 仅记录原始版本和核对信息，不新增历史例外。新点的覆盖依据按 06-1 正常登记。06-1 若发生变更，核对受影响的后续结论后再登记。

## 首次归档的范围

本表是 [22b69d0](https://github.com/AotingZhu/ML_KBase/commit/22b69d095ecafc7a945289f0f1c251c906063892) 时的迁移说明，后续以登记和实测为准。正式目录 167 点，首批已有 5 点材料。首批 06-1 依据与 [原提交](https://github.com/AotingZhu/ML_KBase/commit/5b9497b71e8473be4cd17cbe95c1ce30f39a03fc) 一致。[#47](https://github.com/AotingZhu/ML_KBase/pull/47) 说明复用了已审分支，未找到独立的 06-1 通过链接，T18A 仍须逐点核对覆盖依据。

| 知识点原件 | 已归档的补充材料 | 初始情况 |
|---|---|---|
| [链式法则](../../../source/points/math-chain-rule/) | [演示设计](math-chain-rule/06-3.3.md) · [代码复算](math-chain-rule/06-4.md) | A～I 齐，调参未触发，可送 T18A 核验 |
| [基与坐标](../../../source/points/math-basis/) | 无 | 已有 A～C |
| [条件数](../../../source/points/math-condition-number/) | [计算基准](math-condition-number/06-3.2.md) | 已有 A～C 和参数。06-2 最后一项待复验 |
| [导数](../../../source/points/math-derivative/) | [计算基准](math-derivative/06-3.2.md) | 已有 A～C 和参数 |
| [行列式](../../../source/points/math-determinant/) | 无 | 已有 A～C |

[#49 的复审](https://github.com/AotingZhu/ML_KBase/pull/49#issuecomment-8200044933)明确放行导数、行列式。[后续差异](https://github.com/AotingZhu/ML_KBase/compare/afe6e2cf761425875ee6419547d70a2bcfbe98e3...a1fc44c4ed0d1b9d2d142b49f0596e15a8ed2baa)仅涉及条件数 B 的区间。该处已改成“存在逆矩阵”中的 [58,61)，暂只找到[整改回复](https://github.com/AotingZhu/ML_KBase/pull/49#issuecomment-8201958330)。其 06-3.2 另有独立通过记录，可单独保留。具体版本和审核链接见[登记](index.json)。
