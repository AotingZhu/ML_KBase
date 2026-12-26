MLKB.define(/* groups */, {
  resolve(parts) {
    return MLKB.data.get("targets").resolve(parts);
  },
  start(initial) {
    const start = MLKB.features.get("start");
    if (start) start(initial);
    else document.querySelector('[role="status"]').textContent = "离线数据已就绪，尚未装配学习视图。";
  }
});
