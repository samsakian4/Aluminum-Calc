const assert = require('assert');
const { calculate, num, list } = require('./calc.js');
const base = { weight: 2700, width: 1000, entry: 2, exit: 1, speed: 100, density: 2.7, handling: 0, maxRed: 50 };
let r = calculate(base);                       // 2700 kg, 1 m, 1 mm => 1000 m => 10 min
assert.strictEqual(r.passes.length, 1);
assert(Math.abs(r.total - 10) < 1e-9);
r = calculate({ ...base, exit: 0.5 });         // 1000 m + 2000 m
assert.strictEqual(r.passes.length, 2);
assert(Math.abs(r.total - 30) < 1e-9);
r = calculate({ ...base, exit: 0.5, doubling: true, handling: 5 });
assert(Math.abs(r.total - (10 + 10 + 10)) < 1e-9);
r = calculate({ ...base, exit: 0.5, schedule: [1.2, 0.5], speeds: [200] });
assert(Math.abs(r.passes[0].run - 1000 / 1.2 / 200) < 1e-9);
assert.strictEqual(r.passes[1].speed, 100);
assert.strictEqual(num('۰٫۳۵'), 0.35);
assert.deepStrictEqual(list('۱٫۲، 0.6 → 0.3'), [1.2, 0.6, 0.3]);
assert.throws(() => calculate({ ...base, exit: 3 }));
assert.throws(() => calculate({ ...base, width: NaN }));
assert.throws(() => calculate({ ...base, schedule: [1.5] }));
console.log('all tests passed');
