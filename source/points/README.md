# 单点目录

每个稳定 ID 单独占一个同名目录。此处不含正式材料。可运行的完整受控树放在 [build/fixtures/source/points](../../build/fixtures/source/points)，替换样例在 [build/fixtures/replacement/test-a](../../build/fixtures/replacement/test-a)。输入、生成规则与读取接口见 [构建说明](../../build/README.md)。

| 相对 ID 目录的位置 | 用途 |
|---|---|
| coverage.json | T06 原始依据行，材料键 A～I 对应本点 modules/A.json 等 |
| modules/A.json 至 modules/I.json | 按覆盖结论提供的 T07A 模块。D 的步骤含正文与依据 |
| code/、latex/ | UTF-8 代码与公式原文，仅由本点片段的 file 引用 |
| resources/ | 本点静态 SVG，模块的 graphic 给出文件名 |
| registration.json | id 与 capabilities 数组。无能力时传空数组 |
| parameters.json | 调参适用时提供 parameters 数组和适用的 presets |
| compute.js、demo.js | 适用能力各自的函数表达式，只消费已校验状态，教学代码不从这里读取 |

仅用目标 ID、逻辑片段和公共关系记录跨点关联。禁止复制目标详情、越界路径、符号链接和未被清单消费的材料。
