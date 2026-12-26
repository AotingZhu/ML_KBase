// 每行一个阶段，按依赖顺序列出 { src, id }。路径相对 index.html。
// 外壳不自带业务注册。接入时由制作端填入资源，并绑定目标核对和启动函数。
MLKB.define([
  ["identity", []],  // 标识与位置
  ["relations", []], // 关系和最终等级
  ["details", []],   // 详情及图形
  ["text", []],      // 全文原文及锚点
  ["features", []],  // 通用功能
  ["points", []]     // 逐点实现
], {
  start() {
    document.querySelector('[role="status"]').textContent = "离线入口已就绪，尚未装配学习内容。";
  }
});
