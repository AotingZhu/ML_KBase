"use strict";
MLKB.points.register("test-a", Object.freeze({
  compute: (({ x }) => x * x
),
  demo: (({ x }) => ({ radius: x })
)
}));
