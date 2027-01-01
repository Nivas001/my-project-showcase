#!/usr/bin/env node
/**
 * Plays Sunny Acres without graphics: `npm run test:acres`.
 *
 * A simple bot walks the farm at human speed, so a balance change that makes
 * the fair unreachable, or a rule that lets coins go negative, fails here.
 */
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// The sources import each other without extensions, as the bundler expects.
registerHooks({
  resolve: (spec, ctx, next) =>
    next(spec.startsWith("./") && !/\.\w+$/.test(spec) ? `${spec}.ts` : spec, ctx),
});
const { Farm } = await import("../src/components/sim/acres/sim.ts");
const { Bot } = await import("../src/components/sim/acres/bot.ts");
const B = await import("../src/components/sim/acres/balance.ts");

const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

function play(seed, maxDays = 30) {
  const farm = new Farm(null, rng(seed));
  const bot = new Bot();
  const marks = {};
  for (let i = 0; i < maxDays * B.DAY_SECONDS * 30; i++) {
    farm.step(1 / 30, bot.next(farm));
    for (const e of farm.drain())
      if (e.t === "level") marks[e.level] ??= +(farm.day + farm.dayT).toFixed(1);
    assert(farm.coins >= 0 && Number.isFinite(farm.coins), "coins went wrong");
    assert(farm.can >= 0 && farm.carried <= farm.basketSize, "carrying too much");
    assert(
      Object.values(farm.basket).every((n) => n >= 0),
      "negative basket",
    );
    if (farm.won) return { won: farm.day, marks, stats: farm.stats, farm };
  }
  return { won: null, marks, stats: farm.stats, farm };
}

const runs = [3, 17, 99, 2024, 777].map((s) => play(s));
for (const r of runs) {
  assert(r.won, `the fair was never won: ${JSON.stringify(r.marks)}`);
  console.log(
    `won on day ${r.won}`,
    "levels",
    JSON.stringify(r.marks),
    `earned ${r.stats.earned}, orders ${r.stats.orders}`,
  );
}
// A saved farm comes back the same.
const a = runs[0].farm;
const b = new Farm(JSON.parse(JSON.stringify(a.save())));
assert.deepEqual(b.save(), a.save());
assert.equal(b.level, a.level);
// Standing still on an empty farm never breaks anything.
const idle = new Farm(null, rng(5));
for (let i = 0; i < 20000; i++) idle.step(1 / 30, { x: 0, z: 0 });
console.log("ok");
