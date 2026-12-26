(() => {
  "use strict";

  const freeze = Object.freeze;
  const key = (a, b) => JSON.stringify([a, b]);

  // T07B 的 edges 是已通过 T04 校验的序列化结果。保护底图，不冻结上游对象。
  function readEdge(locations, edge) {
    const { fromId, toId, type, sources } = edge;
    if (!locations.resolve(fromId) || !locations.resolve(toId) || fromId === toId ||
        !/^REQ-0(5[89]|6[0-6])$/.test(type) || !Array.isArray(sources) || !sources.length ||
        !sources.every(s => Number.isInteger(s.index) && s.index >= 0 &&
          (s.derived === false || (s.derived === true && type === "REQ-059")) &&
          [s.basis, s.reason].every(v => typeof v === "string" && v.trim() && !v.includes("[业务内容占位]")))) {
      throw new Error("图谱关系或来源无效：" + fromId + " → " + toId + " " + type);
    }
    return freeze({ ...edge, sources: freeze(sources.map(s => freeze({ ...s }))) });
  }

  function graph(kind, scope, ids, edges, branches, coordinates, expanded) {
    const initial = freeze({
      coordinates: freeze(coordinates),
      expanded: freeze(expanded),
      view: freeze({ scale: 1, x: 0, y: 0 })
    });
    return freeze({
      kind, ...scope, ids: freeze(ids), edges: freeze(edges), branches: freeze(branches), initial
    });
  }

  // T03 的流程顺序、模型分支顺序及分支内顺序决定首引用。先选位置，再分列。
  function byPosition(locations, edges, dimension) {
    const columns = new Map();
    const anchors = new Map();
    function add(position) {
      const { dimension, branch, targetId, role } = position;
      const k = key(dimension, branch);
      if (!columns.has(k)) columns.set(k, { key: k, dimension, branch, positions: [] });
      columns.get(k).positions.push(position);
      if (role === "primary" || !anchors.has(targetId)) anchors.set(targetId, position);
    }
    if (dimension !== "model") locations.flow.forEach(add);
    if (dimension !== "flow") {
      for (const branch of locations.modelBranches) locations.model(branch).forEach(add);
    }

    const branches = [...columns.values()];
    const coordinates = [];
    branches.forEach((column, x) => {
      let y = 0;
      for (const position of column.positions) {
        const id = position.targetId;
        if (!dimension || anchors.get(id) === position) {
          coordinates.push(freeze({ id, x, y: y++, key: column.key, position }));
        }
      }
      freeze(column.positions);
      freeze(column);
    });
    const inside = dimension ? edges.filter(e => anchors.has(e.fromId) && anchors.has(e.toId)) : [];
    return graph(dimension ? "dimension" : "references", dimension ? { dimension } : {},
      [...anchors.keys()], inside, branches, coordinates, branches.map(b => b.key));
  }

  function indexOutgoing(edges) {
    const outgoing = new Map();
    for (const edge of edges) {
      if (!outgoing.has(edge.fromId)) outgoing.set(edge.fromId, []);
      outgoing.get(edge.fromId).push(edge);
    }
    return outgoing;
  }

  function chain(kind, root, outgoing) {
    // 只计从当前点可达的入边。已遇见的终点仍须保留每一条来路。
    const incoming = new Map([[root, 0]]);
    const edges = [];
    for (const id of incoming.keys()) {
      for (const edge of outgoing.get(id) ?? []) {
        edges.push(edge);
        incoming.set(edge.toId, (incoming.get(edge.toId) ?? 0) + 1);
      }
    }

    // 拓扑分层取最长深度，让每条边都向下一层或更远。直接邻点仍由展开键决定。
    const coordinates = [];
    let layer = incoming.get(root) === 0 ? [root] : [];
    for (let x = 0; layer.length; x++) {
      const next = [];
      layer.sort().forEach((id, y) => {
        coordinates.push(freeze({ id, x, y }));
        for (const { toId } of outgoing.get(id) ?? []) {
          incoming.set(toId, incoming.get(toId) - 1);
          if (!incoming.get(toId)) next.push(toId);
        }
      });
      layer = next;
    }
    if (coordinates.length !== incoming.size) throw new Error(kind + " 可达范围成环：" + root);
    const branches = edges.map(({ fromId, toId }) => freeze({ key: key(fromId, toId), fromId, toId }));
    return graph(kind, { root }, coordinates.map(c => c.id), edges, branches, coordinates,
      branches.filter(b => b.fromId === root).map(b => b.key));
  }

  function build(locations, rows) {
    const edges = rows.map(row => readEdge(locations, row));
    const prerequisites = indexOutgoing(edges.filter(e => e.type === "REQ-058"));
    const advancements = indexOutgoing(edges.filter(e => e.type === "REQ-059"));
    function from(kind, id, outgoing) {
      if (!locations.resolve(id)) throw new Error("当前知识点不存在：" + id);
      return chain(kind, id, outgoing);
    }
    return freeze({
      dimension(name) {
        if (name !== "flow" && name !== "model") throw new Error("无效维度：" + name);
        return byPosition(locations, edges, name);
      },
      references: () => byPosition(locations, edges),
      prerequisite: id => from("prerequisite", id, prerequisites),
      advancement: id => from("advancement", id, advancements)
    });
  }

  function visible(full, { expanded = full.initial.expanded, include = () => true,
                           temporaryIds = [], temporaryEdges = [] } = {}) {
    const open = new Set(expanded);
    const reached = new Set();
    const active = new Set();
    if (full.root !== undefined) {
      // 从根重算展开贡献。脱离根的展开键不能使其后代单独出现。
      const outgoing = indexOutgoing(full.branches.filter(b => open.has(b.key)));
      reached.add(full.root);
      for (const id of reached) {
        for (const branch of outgoing.get(id) ?? []) {
          reached.add(branch.toId);
          active.add(branch.key);
        }
      }
    } else {
      for (const branch of full.branches) {
        if (open.has(branch.key)) {
          for (const p of branch.positions) reached.add(p.targetId);
        }
      }
    }

    // 先筛选，再仅补回底图中指定的节点和边。临时边按底图对象识别。
    const extra = new Set(temporaryIds);
    const links = new Set(temporaryEdges);
    for (const edge of full.edges) {
      if (links.has(edge)) {
        extra.add(edge.fromId);
        extra.add(edge.toId);
      }
    }
    const ids = full.ids.filter(id => (reached.has(id) && include(id)) || extra.has(id));
    const shown = new Set(ids);
    const edges = full.edges.filter(e => links.has(e) ||
      (shown.has(e.fromId) && shown.has(e.toId) &&
       (full.kind === "dimension" || active.has(key(e.fromId, e.toId)))));
    const coordinates = full.initial.coordinates.filter(c => shown.has(c.id) &&
      (full.kind !== "references" || open.has(c.key) || !reached.has(c.id)));
    return { ids, edges, coordinates };
  }

  MLKB.features.register("graphs", freeze({ build, visible }));
})();
