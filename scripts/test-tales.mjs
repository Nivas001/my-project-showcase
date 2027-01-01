#!/usr/bin/env node
/**
 * Walks every path through every tale: `npm run test:tales`.
 * Fails on a missing scene, a dead end, an ending nobody can reach, a scene
 * nobody can see, a locked choice that can never open, or a shelf entry that
 * disagrees with its story.
 */
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve: (spec, ctx, next) =>
    next(spec.startsWith("./") && !/\.\w+$/.test(spec) ? `${spec}.ts` : spec, ctx),
});
const { TALE_INDEX, loadTale } = await import("../src/content/tales/index.ts");
const { allowed, apply, begin, settle } = await import("../src/content/tales/types.ts");

for (const meta of TALE_INDEX) {
  const tale = await loadTale(meta.slug);
  for (const key of Object.keys(meta))
    assert.deepEqual(meta[key], tale[key], `${meta.slug}: ${key} differs on the shelf`);
  const scenes = new Set();
  const endings = new Map();
  const opened = new Set();
  const gated = new Set();
  const seen = new Set();
  const queue = [[tale.start, begin(tale), 0]];
  while (queue.length) {
    const [raw, state, depth] = queue.pop();
    const id = settle(tale, raw, state);
    const key = id + JSON.stringify(state);
    if (seen.has(key)) continue;
    seen.add(key);
    const scene = tale.scenes[id];
    assert(scene, `${meta.slug}: no scene called ${id}`);
    assert(depth < 40, `${meta.slug}: loops at ${id}`);
    scenes.add(id);
    if (scene.ending) {
      endings.set(scene.ending.id, (endings.get(scene.ending.id) ?? 0) + 1);
      continue;
    }
    const open = (scene.choices ?? []).filter((c) => {
      const name = `${id}: ${c.say}`;
      if (c.need) gated.add(name);
      const ok = allowed(c, state);
      if (ok && c.need) opened.add(name);
      return ok;
    });
    assert(open.length, `${meta.slug}: dead end at ${id}`);
    for (const c of open) queue.push([c.to, apply(tale, state, c.add), depth + 1]);
  }
  const unseen = Object.entries(tale.scenes)
    .filter(([id, s]) => !s.route && !scenes.has(id))
    .map(([id]) => id);
  assert.deepEqual(unseen, [], `${meta.slug}: scenes nobody can reach`);
  assert.equal(endings.size, meta.endings, `${meta.slug}: endings reached ${[...endings.keys()]}`);
  assert.deepEqual(
    [...gated].filter((g) => !opened.has(g)),
    [],
    `${meta.slug}: choices that never open`,
  );
  console.log(
    `${meta.slug}: ${scenes.size} scenes, endings ${JSON.stringify(Object.fromEntries(endings))}`,
  );
}
console.log("ok");
