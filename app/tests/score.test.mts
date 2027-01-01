// Compares the app's scoring with scikit-learn's own output (ml/export_model.py).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { band, score } from '../src/model/score.ts';

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const model = read('../src/model/model.json');
const { children, answers, scores } = read('./expected.json');

let worst = 0;
answers.forEach((a: number[], i: number) => {
  worst = Math.max(worst, Math.abs(score(model, a) - scores[i]));
});
assert.ok(worst < 1e-6, `largest difference ${worst}`);

// Making any single answer worse must never lower the score.
let checks = 0;
for (const a of answers as number[][]) {
  const base = score(model, a);
  a.forEach((v, j) => {
    if (v >= (model.features[j] === 'study_focus' ? 2 : 3)) return;
    const b = [...a];
    b[j]++;
    checks++;
    assert.ok(score(model, b) >= base - 1e-9, `${model.features[j]} lowered the score`);
  });
}

const n = model.features.length;
assert.equal(band(model, score(model, Array(n).fill(0))), 'low');
assert.equal(band(model, score(model, model.features.map((f: string) => (f === 'study_focus' ? 2 : 3)))), 'high');
assert.equal(band(model, model.cuts.moderate), 'moderate');
assert.equal(band(model, model.cuts.high), 'moderate');
assert.throws(() => score(model, [1, 2]));

// Every question on screen must exist in the model, in either direction.
const { QUESTIONS } = await import('../src/questions.ts');
assert.deepEqual(QUESTIONS.map((q) => q.id).sort(), [...model.features].sort());
console.log(`OK: ${children} children + ${answers.length - children} random sheets match Python (max diff ${worst.toExponential(1)}); ${checks} worse-answer checks passed`);
