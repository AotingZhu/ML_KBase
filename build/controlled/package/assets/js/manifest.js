MLKB.define([["identity",[{"id":"identity","src":"assets/data/identity.js"},{"id":"catalog","src":"assets/data/catalog.js"},{"id":"locations","src":"assets/data/locations.js"}]],["relations",[{"id":"relations","src":"assets/data/relations.js"},{"id":"ratings","src":"assets/data/ratings.js"},{"id":"coverage","src":"assets/data/coverage.js"},{"id":"edges","src":"assets/data/edges.js"},{"id":"grades","src":"assets/data/grades.js"},{"id":"requirements","src":"assets/data/requirements.js"}]],["details",[{"id":"detail-protocol","src":"assets/data/detail-protocol.js"},{"id":"inline","src":"assets/data/inline.js"},{"id":"details","src":"assets/data/details.js"},{"id":"parameters","src":"assets/data/parameters.js"},{"id":"graphics","src":"assets/data/graphics.js"},{"id":"targets","src":"assets/data/targets.js"}]],["text",[{"id":"records","src":"assets/data/records.js"},{"id":"anchors","src":"assets/data/anchors.js"},{"id":"links","src":"assets/data/links.js"}]],["features",[{"id":"copy","src":"assets/js/copy.js"}]],["points",[{"id":"test-a","src":"assets/points/p-d7ef9a39720870db13b85251d2f81938233b8417e9ef596c773638c5d38fd60c.js"}]]], {
  resolve(parts) {
    return MLKB.data.get("targets").resolve(parts);
  },
  start(initial) {
    const start = MLKB.features.get("start");
    if (start) start(initial);
    else document.querySelector('[role="status"]').textContent = "离线数据已就绪，尚未装配学习视图。";
  }
});
