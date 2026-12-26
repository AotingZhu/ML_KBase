(() => {
  "use strict";

  const freeze = Object.freeze;
  const before = (a, b) => a.toId < b.toId || (a.toId === b.toId && a.type <= b.type);

  // 无值 yield 是可暂停点。逐项归并，避免一个高度节点的排序占满时间片。
  function* ordered(items) {
    for (let width = 1; width < items.length; width *= 2) {
      const merged = [];
      for (let left = 0; left < items.length; left += 2 * width) {
        const middle = Math.min(left + width, items.length);
        const end = Math.min(middle + width, items.length);
        let i = left, j = middle;
        while (i < middle || j < end) {
          merged.push(j === end || (i < middle && before(items[i], items[j])) ? items[i++] : items[j++]);
          yield;
        }
      }
      items = merged;
    }
    return items;
  }

  function* adjacency(full) {
    const nodes = new Map();
    for (const id of full.ids) {
      nodes.set(id, { out: [], incoming: [] });
      yield;
    }
    const both = full.kind === "dimension";
    const allowed = full.kind === "prerequisite" ? "REQ-058" : "REQ-059";
    for (const edge of full.edges) {
      const { fromId, toId, type } = edge;
      yield;
      if (!nodes.has(fromId) || !nodes.has(toId) ||
          !(both ? /^REQ-0(5[89]|6[0-6])$/.test(type) : type === allowed)) continue;
      nodes.get(fromId).out.push({ toId, type, edge });
      if (both) nodes.get(toId).out.push({ toId: fromId, type, edge });
    }
    for (const [fromId, node] of nodes) {
      const sorted = yield* ordered(node.out);
      node.out = [];
      let step;
      for (const { toId, type, edge } of sorted) {
        if (!step || step.toId !== toId || step.type !== type) {
          step = { fromId, toId, type, edges: [] };
          node.out.push(step);
          nodes.get(toId).incoming.push(fromId);
        }
        // 遍历方向归一化，原向、角色和来源始终留在 T13 原对象上。
        step.edges.push(edge);
        yield;
      }
      for (const item of node.out) {
        freeze(item.edges);
        freeze(item);
        yield;
      }
      yield;
    }
    return nodes;
  }

  function* distances(nodes, end) {
    // Map 按插入顺序迭代，兼作广搜队列与已发现集合。
    const distance = new Map([[end, 0]]);
    for (const [id, d] of distance) {
      for (const prev of nodes.get(id).incoming) {
        if (!distance.has(prev)) distance.set(prev, d + 1);
        yield;
      }
      yield;
    }
    return distance;
  }

  function* reachable(nodes, distance, visited, minDistance, candidate, end) {
    if (visited.has(candidate) || !distance.has(candidate)) return false;
    // 距离严格递减的后缀若全低于前缀最小距离，必定避开整个前缀。
    if (distance.get(candidate) < minDistance) return true;
    const queue = new Set([candidate]);
    for (const id of queue) {
      for (const { toId } of nodes.get(id).out) {
        yield;
        if (toId === end) return true;
        if (!visited.has(toId)) queue.add(toId);
      }
      yield;
    }
    return false;
  }

  function path(ids, steps) {
    return freeze({ status: "path", ids: freeze(ids), steps: freeze(steps), length: steps.length });
  }

  function* search(full, start, end) {
    const nodes = yield* adjacency(full);
    if (!nodes.has(start) || !nodes.has(end)) return { status: "invalid" };
    const distance = yield* distances(nodes, end);
    if (!distance.has(start)) return { status: "unreachable", message: "无有效路径" };

    const ids = [start], first = [];
    let id = start;
    while (id !== end) {
      for (const step of nodes.get(id).out) {
        yield;
        if (distance.get(step.toId) === distance.get(id) - 1) {
          first.push(step);
          id = step.toId;
          ids.push(id);
          break;
        }
      }
    }
    yield path(ids, first);

    const visited = new Set([start]);
    const stack = [{ id: start, next: 0, min: distance.get(start), same: true }];
    while (stack.length) {
      yield;
      const top = stack[stack.length - 1];
      const out = nodes.get(top.id).out;
      if (top.id === end || top.next === out.length) {
        if (top.id === end && !top.same) {
          const resultIds = [], steps = [];
          for (const frame of stack) {
            resultIds.push(frame.id);
            if (frame.step) steps.push(frame.step);
            yield;
          }
          yield path(resultIds, steps);
        }
        visited.delete(top.id);
        stack.pop();
        continue;
      }
      const step = out[top.next++];
      const next = step.toId;
      if (!(yield* reachable(nodes, distance, visited, top.min, next, end))) continue;
      visited.add(next);
      // 每个 (fromId, toId, type) 对应唯一邻接对象，逐段比较即可跳过首条。
      const same = top.same && step === first[stack.length - 1];
      stack.push({ id: next, step, next: 0, same, min: Math.min(top.min, distance.get(next)) });
    }
    return { status: "done" };
  }

  function createQuery() {
    let current;
    return function start(full, from, to, receive) {
      current?.cancel();
      if (!["dimension", "prerequisite", "advancement"].includes(full.kind) ||
          !Array.isArray(full.ids) || !Array.isArray(full.edges) || typeof receive !== "function") {
        throw new TypeError("需要 T13 可查询完整图和结果回调");
      }
      let iterator = search(full, from, to);
      let timer = null, state = "running";
      function run() {
        if (state !== "running") return;
        timer = null;
        const deadline = performance.now() + 8;
        do {
          const { value, done } = iterator.next();
          if (done || value) {
            state = done ? "finished" : "waiting";
            if (done) iterator = null;
            receive(value, handle);
            return;
          }
        } while (performance.now() < deadline);
        timer = setTimeout(run, 0);
      }
      function schedule(expected) {
        if (state !== expected) return;
        state = "running";
        timer = setTimeout(run, 0);
      }
      const handle = freeze({
        get state() { return state; },
        next() { schedule("waiting"); },
        pause() {
          if (state !== "running") return;
          clearTimeout(timer);
          timer = null;
          state = "paused";
        },
        resume() { schedule("paused"); },
        cancel() {
          clearTimeout(timer);
          iterator = null;
          state = "cancelled";
          if (current === handle) current = null;
        }
      });
      current = handle;
      timer = setTimeout(run, 0);
      return handle;
    };
  }

  MLKB.features.register("paths", freeze({ createQuery }));
})();
